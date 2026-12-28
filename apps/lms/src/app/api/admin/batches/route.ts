import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { User, Course } from '@/lib/server/types';
import { ObjectId, Filter, UpdateFilter } from 'mongodb';

export interface BatchDoc {
  _id?: ObjectId | string;
  id?: string;
  name: string;
  courseName: string;
  courseId?: string;
  cohort?: string;
  studentEmails: string[];
  studentNames?: string[];
  status?: string;
  createdAt: number;
  updatedAt: number;
}

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: authResult.status || 403 });
    }

    const batchesCol = await getCollection<BatchDoc>('batches');
    const usersCol = await getCollection<User>('users');

    const [rawBatches, allStudents] = await Promise.all([
      batchesCol.find({}).sort({ createdAt: -1 }).toArray().catch(() => []),
      usersCol.find({ role: { $in: ['STUDENT', 'student', 'ROLE_STUDENT'] } }).toArray().catch(() => []),
    ]);

    // Exclude any corrupted or empty records
    const batches = rawBatches.filter(
      (b) => b.name && b.courseName && b.name.trim() !== ''
    );

    // Student map by email
    const studentMap = new Map<string, { id: string; name: string; email: string; status: string; cohort: string }>();
    for (const s of allStudents) {
      if (s.email) {
        studentMap.set(s.email.toLowerCase(), {
          id: s.id || s._id?.toString() || '',
          name: s.name,
          email: s.email,
          status: s.status || 'Active',
          cohort: s.cohort || '2026-A',
        });
      }
    }

    // Enrich batches with full student objects
    const enriched = batches.map((b) => {
      const emails = b.studentEmails || [];
      const members = emails
        .map((email) => studentMap.get(email.toLowerCase()))
        .filter(Boolean);

      return {
        id: b.id || b._id?.toString(),
        name: b.name,
        courseName: b.courseName,
        courseId: b.courseId || '',
        cohort: b.cohort || '2026-A',
        studentEmails: emails,
        studentCount: emails.length,
        members,
        status: b.status || 'Active',
        createdAt: b.createdAt || Date.now(),
        updatedAt: b.updatedAt || Date.now(),
      };
    });

    return NextResponse.json(enriched);
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error';
    console.error('Error fetching batches:', error);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: authResult.status || 403 });
    }

    const body = await req.json();

    if (body.action === 'transfer') {
      const fromBatchName = (body.fromBatch || body.from || '').trim();
      const toBatchName = (body.toBatch || body.to || '').trim();

      if (!fromBatchName || !toBatchName) {
        return NextResponse.json({ error: 'Source and destination batches are required for transfer' }, { status: 400 });
      }
      if (fromBatchName.toLowerCase() === toBatchName.toLowerCase()) {
        return NextResponse.json({ error: 'Source and destination batches cannot be the same' }, { status: 400 });
      }

      const batchesCol = await getCollection<BatchDoc>('batches');
      const usersCol = await getCollection<User>('users');

      // Find source batch
      const sourceBatch = await batchesCol.findOne({
        name: { $regex: `^${fromBatchName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' }
      });

      if (!sourceBatch) {
        return NextResponse.json({ error: `Source batch "${fromBatchName}" not found` }, { status: 404 });
      }

      // Find target batch
      const targetBatch = await batchesCol.findOne({
        name: { $regex: `^${toBatchName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' }
      });

      if (!targetBatch) {
        return NextResponse.json({ error: `Destination batch "${toBatchName}" not found` }, { status: 404 });
      }

      const emailsToTransfer = sourceBatch.studentEmails || [];
      const now = Date.now();

      if (emailsToTransfer.length > 0) {
        // 1. Add all student emails to target batch
        await batchesCol.updateOne(
          { _id: targetBatch._id },
          {
            $addToSet: { studentEmails: { $each: emailsToTransfer } },
            $set: { updatedAt: now }
          }
        );

        // 2. Remove all students from source batch
        await batchesCol.updateOne(
          { _id: sourceBatch._id },
          {
            $set: { studentEmails: [], updatedAt: now }
          }
        );

        // 3. Update student user records
        for (const email of emailsToTransfer) {
          const userDoc = await usersCol.findOne({ email: email.toLowerCase() });
          if (userDoc) {
            const currentBatches = (userDoc.batches || []).filter(
              (b) => b.toLowerCase() !== fromBatchName.toLowerCase()
            );
            if (!currentBatches.some((b) => b.toLowerCase() === toBatchName.toLowerCase())) {
              currentBatches.push(toBatchName);
            }

            const cleanEnrolled = (userDoc.enrolledCourses || []).filter(
              (c) => c.toLowerCase() !== fromBatchName.toLowerCase() && !c.toLowerCase().endsWith(` - ${fromBatchName.toLowerCase()}`)
            );
            if (!cleanEnrolled.some((c) => c.toLowerCase() === toBatchName.toLowerCase())) {
              cleanEnrolled.push(toBatchName);
            }

            await usersCol.updateOne(
              { _id: userDoc._id },
              {
                $set: {
                  batch: toBatchName,
                  batches: currentBatches,
                  enrolledCourses: cleanEnrolled,
                  updatedAt: now,
                }
              }
            );
          }
        }
      }

      return NextResponse.json({
        success: true,
        message: `Successfully transferred ${emailsToTransfer.length} students from "${fromBatchName}" to "${toBatchName}".`,
        transferredCount: emailsToTransfer.length,
        fromBatch: fromBatchName,
        toBatch: toBatchName,
      });
    }

    const { name, courseName, courseId, cohort, studentEmails } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Batch name is required' }, { status: 400 });
    }
    if (!courseName || !courseName.trim()) {
      return NextResponse.json({ error: 'Course name is required' }, { status: 400 });
    }

    const cleanBatchName = name.trim();
    const cleanCourseName = courseName.trim();
    const cleanEmails: string[] = Array.isArray(studentEmails)
      ? studentEmails.map((e: string) => e.trim().toLowerCase()).filter(Boolean)
      : [];

    const batchesCol = await getCollection<BatchDoc>('batches');
    const usersCol = await getCollection<User>('users');
    const coursesCol = await getCollection<Course>('courses');

    const now = Date.now();

    // Upsert batch
    await batchesCol.updateOne(
      { name: cleanBatchName },
      {
        $set: {
          name: cleanBatchName,
          courseName: cleanCourseName,
          courseId: courseId || '',
          cohort: cohort || '2026-A',
          updatedAt: now,
          status: 'Active',
        },
        $setOnInsert: {
          createdAt: now,
        },
        $addToSet: {
          studentEmails: { $each: cleanEmails },
        },
      },
      { upsert: true }
    );

    // If students were provided, update each student's enrolledCourses and batch
    if (cleanEmails.length > 0) {
      await usersCol.updateMany(
        { email: { $in: cleanEmails } },
        {
          $addToSet: { enrolledCourses: cleanCourseName },
          $set: { batch: cleanBatchName, updatedAt: now },
        }
      );

      // Increment course enrolledCount
      let courseFilter: Filter<Course> = { name: cleanCourseName };
      if (courseId) {
        try {
          courseFilter = { _id: new ObjectId(courseId) } as Filter<Course>;
        } catch {
          courseFilter = { id: courseId } as Filter<Course>;
        }
      }
      await coursesCol.updateOne(courseFilter, {
        $inc: { enrolledCount: cleanEmails.length },
      }).catch(() => null);
    }

    return NextResponse.json({
      success: true,
      message: `Batch "${cleanBatchName}" successfully created.`,
      batch: {
        name: cleanBatchName,
        courseName: cleanCourseName,
        studentCount: cleanEmails.length,
      },
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error';
    console.error('Error creating batch:', error);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: authResult.status || 403 });
    }

    const url = new URL(req.url);
    let batchNameOrId = url.searchParams.get('batch') || url.searchParams.get('id') || url.searchParams.get('name') || '';

    if (!batchNameOrId) {
      try {
        const body = await req.json();
        batchNameOrId = body.batch || body.id || body.name || '';
      } catch {
        // empty body
      }
    }

    if (!batchNameOrId || !batchNameOrId.trim()) {
      return NextResponse.json({ error: 'Batch identifier is required to delete' }, { status: 400 });
    }

    const cleanTarget = batchNameOrId.trim();
    const batchesCol = await getCollection<BatchDoc>('batches');
    const usersCol = await getCollection<User>('users');
    const coursesCol = await getCollection<Course>('courses');

    const escapedTarget = cleanTarget.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const batchFilter: Record<string, unknown> = {
      $or: [
        { name: cleanTarget },
        { name: { $regex: `^${escapedTarget}$`, $options: 'i' } },
        ...(ObjectId.isValid(cleanTarget) && cleanTarget.length === 24 ? [{ _id: new ObjectId(cleanTarget) }] : []),
        { id: cleanTarget }
      ]
    };

    const targetDoc = await batchesCol.findOne(batchFilter);
    const actualBatchName = targetDoc ? targetDoc.name : cleanTarget;

    // 1. Delete batch document from batches collection
    await batchesCol.deleteMany({
      $or: [
        { name: actualBatchName },
        { name: { $regex: `^${escapedTarget}$`, $options: 'i' } },
        ...(targetDoc?._id ? [{ _id: targetDoc._id }] : [])
      ]
    });

    const now = Date.now();

    // 2. Clear batch string from students where batch == actualBatchName
    await usersCol.updateMany(
      {
        batch: { $regex: `^${escapedTarget}$`, $options: 'i' }
      },
      {
        $set: { batch: '', updatedAt: now }
      }
    );

    // 3. Remove actualBatchName from batches array and clean up enrolledCourses
    const affectedUsers = await usersCol.find({
      $or: [
        { batch: { $regex: `^${escapedTarget}$`, $options: 'i' } },
        { batches: { $regex: `^${escapedTarget}$`, $options: 'i' } },
        { enrolledCourses: { $regex: escapedTarget, $options: 'i' } }
      ]
    }).toArray();

    for (const u of affectedUsers) {
      const cleanBatches = (u.batches || []).filter(
        (b) => b.toLowerCase() !== actualBatchName.toLowerCase() && b.toLowerCase() !== cleanTarget.toLowerCase()
      );
      const cleanEnrolled = (u.enrolledCourses || []).filter((c) => {
        const lower = c.toLowerCase();
        const targetLower = actualBatchName.toLowerCase();
        return (
          lower !== targetLower &&
          !lower.endsWith(` - ${targetLower}`) &&
          !lower.endsWith(`:${targetLower}`) &&
          lower !== cleanTarget.toLowerCase()
        );
      });

      await usersCol.updateOne(
        { _id: u._id },
        {
          $set: {
            batches: cleanBatches,
            enrolledCourses: cleanEnrolled,
            updatedAt: now,
          }
        }
      );
    }

    // 4. Also unassign from mentorFolders in courses if matched
    await coursesCol.updateMany(
      { 'mentorFolders.name': { $regex: `^${escapedTarget}$`, $options: 'i' } },
      {
        $set: {
          'mentorFolders.$[elem].assignedStudentEmails': [],
          'mentorFolders.$[elem].assignedStudentIds': [],
        }
      },
      {
        arrayFilters: [{ 'elem.name': { $regex: `^${escapedTarget}$`, $options: 'i' } }]
      } as any
    ).catch(() => null);

    return NextResponse.json({
      success: true,
      message: `Batch "${actualBatchName}" deleted successfully.`,
      deletedBatch: actualBatchName,
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error';
    console.error('Error deleting batch:', error);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
