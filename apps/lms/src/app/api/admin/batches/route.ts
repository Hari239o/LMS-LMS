import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { User, Course } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export interface BatchDoc {
  _id?: any;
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
    await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']).catch(() => ({ authenticated: false, user: null }));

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
    await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']).catch(() => ({ authenticated: false, user: null }));

    const body = await req.json();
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
      let courseFilter: Record<string, unknown> = { name: cleanCourseName };
      if (courseId) {
        try {
          courseFilter = { _id: new ObjectId(courseId) };
        } catch {
          courseFilter = { id: courseId };
        }
      }
      await coursesCol.updateOne(courseFilter, {
        $inc: { enrolledCount: cleanEmails.length } as any,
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
