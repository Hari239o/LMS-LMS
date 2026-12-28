import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { User, Course, MentorFolder } from '@/lib/server/types';
import { ObjectId, Filter, UpdateFilter } from 'mongodb';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id?: string; userId?: string }> }
) {
  try {
    const p = await params;
    const userId = p.id || p.userId;
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json(
        { error: authResult.error || 'Forbidden: Admin access required' },
        { status: authResult.status || 403 }
      );
    }

    const body = await req.json();
    if (body.action === 'revoke' || body.action === 'unassign') {
      return executeRevokeCourse(userId, body.courseName || body.course, body.email);
    }

    const firstCourseInList = Array.isArray(body.courses) && body.courses.length > 0 ? body.courses[0] : null;
    const courseId = body.courseId || firstCourseInList?.courseId || '';
    const courseName = body.courseName || body.title || body.name || firstCourseInList?.courseName || '';
    const batchName = (body.batch || body.batchName || firstCourseInList?.batch || '').trim();

    const assignedCourseIdentifier = courseName || courseId;

    if (!assignedCourseIdentifier) {
      return NextResponse.json({ error: 'Course name or Course ID is required' }, { status: 400 });
    }

    const usersCol = await getCollection<User>('users');
    const coursesCol = await getCollection<Course>('courses');
    const batchesCol = await getCollection('batches');

    let userFilter: Record<string, unknown> = {};
    try {
      userFilter = { _id: new ObjectId(userId) };
    } catch {
      userFilter = { id: userId };
    }

    let studentUser = await usersCol.findOne(userFilter);
    if (!studentUser && body.email) {
      studentUser = await usersCol.findOne({ email: body.email.toLowerCase() });
      if (studentUser) {
        userFilter = { _id: studentUser._id };
      }
    }

    if (!studentUser) {
      return NextResponse.json({ error: 'Student record not found' }, { status: 404 });
    }

    const now = Date.now();
    const updateSet: Record<string, unknown> = { updatedAt: now };

    const assignmentList: Array<{ courseId?: string; courseName?: string; batch?: string; folderId?: string }> = 
      Array.isArray(body.courses) && body.courses.length > 0
        ? body.courses
        : [{
            courseId: body.courseId,
            courseName: body.courseName || body.title || body.name,
            batch: (body.batch || body.batchName || '').trim(),
            folderId: (body.folderId || '').trim()
          }];

    const coursesToAdd: string[] = [];
    const batchesToAdd: string[] = [];
    const mainCoursesToAdd: string[] = [];
    let lastCourseDoc: Course | null = null;

    for (const item of assignmentList) {
      const itemCourseName = (item.courseName || '').trim();
      const itemCourseId = item.courseId;
      const itemBatchName = (item.batch || '').trim();
      const itemFolderId = (item.folderId || '').trim();
      const assignedIdentifier = itemCourseName || itemCourseId;
      if (!assignedIdentifier) continue;

      const rawCleanCourseName = assignedIdentifier.replace(/\s*\([A-Za-z0-9-]+\)\s*$/, '').trim();

      const courseFilter: Record<string, unknown> = {
        $or: [
          ...(itemCourseId && ObjectId.isValid(itemCourseId) && itemCourseId.length === 24 ? [{ _id: new ObjectId(itemCourseId) }] : []),
          ...(itemCourseId ? [{ id: itemCourseId }] : []),
          { name: assignedIdentifier },
          { title: assignedIdentifier },
          { name: rawCleanCourseName },
          { title: rawCleanCourseName },
          { code: assignedIdentifier },
          ...(rawCleanCourseName ? [
            { name: { $regex: `^${rawCleanCourseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } },
            { title: { $regex: `^${rawCleanCourseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } }
          ] : []),
          ...(ObjectId.isValid(assignedIdentifier) && assignedIdentifier.length === 24 ? [{ _id: new ObjectId(assignedIdentifier) }] : [])
        ]
      };

      const courseDoc = await coursesCol.findOne(courseFilter);
      if (courseDoc) lastCourseDoc = courseDoc;
      const cleanCourseTitle = courseDoc?.title || courseDoc?.name || rawCleanCourseName;

      coursesToAdd.push(cleanCourseTitle);
      mainCoursesToAdd.push(cleanCourseTitle);
      if (courseDoc) {
        if (courseDoc._id) coursesToAdd.push(courseDoc._id.toString());
        if (courseDoc.title) coursesToAdd.push(courseDoc.title);
        if (courseDoc.name) coursesToAdd.push(courseDoc.name);
        if (courseDoc.code) coursesToAdd.push(courseDoc.code);
        updateSet.referenceCourse = cleanCourseTitle;
      }

      let matchingFolder: MentorFolder | undefined = undefined;
      if (itemBatchName || itemFolderId) {
        if (courseDoc && Array.isArray(courseDoc.mentorFolders)) {
          matchingFolder = courseDoc.mentorFolders.find(
            (f: MentorFolder) =>
              (itemFolderId && (f.id === itemFolderId || f.name.toLowerCase() === itemFolderId.toLowerCase())) ||
              (itemBatchName && (f.name.toLowerCase() === itemBatchName.toLowerCase() || f.id === itemBatchName))
          );
        }

        const effectiveBatchName = matchingFolder ? matchingFolder.name : itemBatchName;
        updateSet.batch = effectiveBatchName;
        coursesToAdd.push(effectiveBatchName);
        batchesToAdd.push(effectiveBatchName);

        if (courseDoc) {
          coursesToAdd.push(`${cleanCourseTitle} - ${effectiveBatchName}`);
          if (courseDoc._id) coursesToAdd.push(`${courseDoc._id.toString()}:${effectiveBatchName}`);

          if (matchingFolder) {
            coursesToAdd.push(matchingFolder.id);
            coursesToAdd.push(matchingFolder.name);
            coursesToAdd.push(`${cleanCourseTitle} - ${matchingFolder.name}`);
            if (courseDoc._id) coursesToAdd.push(`${courseDoc._id.toString()}:${matchingFolder.id}`);

            // Register student into the live sub-course folder so future uploaded classes auto-propagate
            if (studentUser.email) {
              await coursesCol.updateOne(
                { _id: courseDoc._id, 'mentorFolders.id': matchingFolder.id },
                {
                  $addToSet: {
                    'mentorFolders.$.assignedStudentEmails': studentUser.email.toLowerCase(),
                    'mentorFolders.$.enrolledStudents': studentUser.email.toLowerCase(),
                    'mentorFolders.$.assignedStudentIds': (studentUser._id?.toString() || userId)
                  }
                }
              ).catch(() => null);
            }
          }
        }

        // If a batch was specified, update/upsert the batch in MongoDB
        if (itemBatchName) {
          const studentEmail = studentUser.email;
          const studentName = studentUser.name;
          await batchesCol.updateOne(
            { name: itemBatchName },
            {
              $setOnInsert: {
                name: itemBatchName,
                courseName: cleanCourseTitle,
                cohort: studentUser.cohort || '2026-A',
                status: 'Active',
                createdAt: now,
              },
              $addToSet: {
                studentEmails: studentEmail,
                studentNames: studentName,
              },
              $set: { updatedAt: now },
            },
            { upsert: true }
          );
        }
      }
    }

    // Ensure all pre-existing courses & batches of this student are preserved in mainCourses and batches
    if (Array.isArray(studentUser.mainCourses)) {
      for (const mc of studentUser.mainCourses) {
        if (typeof mc === 'string' && mc && !mainCoursesToAdd.includes(mc)) mainCoursesToAdd.push(mc);
      }
    }
    if (Array.isArray(studentUser.batches)) {
      for (const b of studentUser.batches) {
        if (typeof b === 'string' && b && !batchesToAdd.includes(b)) batchesToAdd.push(b);
      }
    }
    if (typeof studentUser.batch === 'string' && studentUser.batch && !batchesToAdd.includes(studentUser.batch)) {
      batchesToAdd.push(studentUser.batch);
    }
    if (typeof studentUser.referenceCourse === 'string' && studentUser.referenceCourse && !mainCoursesToAdd.includes(studentUser.referenceCourse)) {
      mainCoursesToAdd.push(studentUser.referenceCourse);
    }

    // Build addToSet object ensuring batches and mainCourses arrays are updated alongside enrolledCourses
    const addToSetObj: Record<string, unknown> = {
      enrolledCourses: { $each: coursesToAdd },
      assignedCourses: { $each: coursesToAdd },
    };
    if (batchesToAdd.length > 0) {
      addToSetObj.batches = { $each: batchesToAdd };
    }
    if (mainCoursesToAdd.length > 0) {
      addToSetObj.mainCourses = { $each: mainCoursesToAdd };
      addToSetObj.referenceCourses = { $each: mainCoursesToAdd };
    }

    // Update user document with enrolledCourses, assignedCourses, batches, and mainCourses safely
    await usersCol.updateOne(userFilter as Filter<User>, {
      $addToSet: addToSetObj as unknown as UpdateFilter<User>['$addToSet'],
      $set: updateSet as unknown as UpdateFilter<User>['$set'],
    });

    const isMentorUser =
      (studentUser.role || '').toUpperCase().includes('MENTOR') ||
      (body.role || '').toUpperCase().includes('MENTOR');

    // If user is a mentor, also update mentor_profiles collection and link mentor on the course/folder
    if (isMentorUser) {
      const mentorProfilesCol = await getCollection('mentor_profiles');
      const targetUserId = studentUser._id?.toString() || userId;
      const targetEmail = (studentUser.email || '').toLowerCase().trim();

      await mentorProfilesCol.updateOne(
        { $or: [{ email: targetEmail }, { mentorEmail: targetEmail }, { contactEmail: targetEmail }, { userId: targetUserId }] },
        {
          $addToSet: { assignedCourses: { $each: coursesToAdd } },
          $set: { updatedAt: now }
        }
      ).catch(() => null);

      if (lastCourseDoc) {
        // Check if an existing folder in lastCourseDoc matches the assignedCourseIdentifier
        const folderMatch = ((lastCourseDoc.mentorFolders || []) as Array<{ id: string; name: string }>).find(
          (f) =>
            f.id === assignedCourseIdentifier ||
            f.name.toLowerCase() === assignedCourseIdentifier.toLowerCase() ||
            `${lastCourseDoc?.title || lastCourseDoc?.name} - ${f.name}`.toLowerCase() === assignedCourseIdentifier.toLowerCase()
        );

        if (folderMatch) {
          await coursesCol.updateOne(
            { _id: lastCourseDoc._id, 'mentorFolders.id': folderMatch.id },
            {
              $set: {
                'mentorFolders.$.mentorName': studentUser.name,
                'mentorFolders.$.mentorEmail': targetEmail,
                'mentorFolders.$.mentorId': targetUserId,
                updatedAt: now
              }
            }
          ).catch(() => null);
        } else {
          // Assign mentor to main course
          await coursesCol.updateOne(
            { _id: lastCourseDoc._id },
            {
              $set: {
                assignedMentorName: studentUser.name,
                assignedMentorEmail: targetEmail,
                assignedMentorId: targetUserId,
                instructor: studentUser.name,
                updatedAt: now
              }
            }
          ).catch(() => null);
        }
      }
    }

    // If a batch was specified, update/upsert the batch in MongoDB
    if (batchName) {
      const studentEmail = studentUser.email;
      const studentName = studentUser.name;
      await batchesCol.updateOne(
        { name: batchName },
        {
          $setOnInsert: {
            name: batchName,
            courseName: assignedCourseIdentifier,
            cohort: studentUser.cohort || '2026-A',
            status: 'Active',
            createdAt: now,
          },
          $addToSet: {
            studentEmails: studentEmail,
            studentNames: studentName,
          },
          $set: { updatedAt: now },
        },
        { upsert: true }
      );
    }

    // Increment course enrolled count if found and not mentor
    if (!isMentorUser) {
      let incFilter: Record<string, unknown> = { name: assignedCourseIdentifier };
      if (courseId) {
        try {
          incFilter = { _id: new ObjectId(courseId) };
        } catch {
          incFilter = { id: courseId };
        }
      }
      await coursesCol.updateOne(incFilter, {
        $inc: { enrolledCount: 1 },
      }).catch(() => null);
    }

    return NextResponse.json({
      success: true,
      message: `Assigned "${assignedCourseIdentifier}" to ${studentUser.name}${batchName ? ` in batch "${batchName}"` : ''}`,
      course: assignedCourseIdentifier,
      batch: batchName || null,
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error';
    console.error('Error assigning course to student:', error);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}

async function executeRevokeCourse(userId: string | undefined, rawCourseName: string, studentEmailParam?: string) {
  if (!rawCourseName) {
    return NextResponse.json({ error: 'Course name is required to revoke access' }, { status: 400 });
  }

  const usersCol = await getCollection<User>('users');
  const coursesCol = await getCollection<Course>('courses');
  const batchesCol = await getCollection('batches');

  let userFilter: Record<string, unknown> = {};
  try {
    userFilter = { _id: new ObjectId(userId) };
  } catch {
    userFilter = { id: userId };
  }

  let studentUser = await usersCol.findOne(userFilter);
  if (!studentUser && studentEmailParam) {
    studentUser = await usersCol.findOne({ email: studentEmailParam.toLowerCase().trim() });
    if (studentUser) {
      userFilter = { _id: studentUser._id };
    }
  }

  if (!studentUser) {
    return NextResponse.json({ error: 'Student record not found' }, { status: 404 });
  }

  const cleanTarget = rawCourseName.trim().toLowerCase();

  // Find course in courses collection
  const courseDoc = await coursesCol.findOne({
    $or: [
      { name: { $regex: `^${cleanTarget.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } },
      { title: { $regex: `^${cleanTarget.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } },
      { code: { $regex: `^${cleanTarget.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } },
      ...(ObjectId.isValid(rawCourseName) && rawCourseName.length === 24 ? [{ _id: new ObjectId(rawCourseName) }] : []),
      { id: rawCourseName }
    ]
  });

  const tokensToRemove = new Set<string>();
  tokensToRemove.add(cleanTarget);
  tokensToRemove.add(rawCourseName.trim());

  if (courseDoc) {
    if (courseDoc._id) tokensToRemove.add(courseDoc._id.toString());
    if (courseDoc.id) tokensToRemove.add(courseDoc.id);
    if (courseDoc.name) tokensToRemove.add(courseDoc.name.toLowerCase());
    if (courseDoc.title) tokensToRemove.add(courseDoc.title.toLowerCase());
    if (courseDoc.code) tokensToRemove.add(courseDoc.code.toLowerCase());

    if (Array.isArray(courseDoc.mentorFolders)) {
      for (const f of courseDoc.mentorFolders) {
        if (f.id) tokensToRemove.add(f.id.toLowerCase());
        if (f.name) tokensToRemove.add(f.name.toLowerCase());
        const cTitle = courseDoc.title || courseDoc.name || rawCourseName;
        tokensToRemove.add(`${cTitle} - ${f.name}`.toLowerCase());
        if (courseDoc._id) {
          tokensToRemove.add(`${courseDoc._id.toString()}:${f.name}`.toLowerCase());
          tokensToRemove.add(`${courseDoc._id.toString()}:${f.id}`.toLowerCase());
        }
      }
    }
  }

  // Also query batches collection for batches matching this course
  const courseBatches = await batchesCol.find({
    courseName: { $regex: `^${cleanTarget.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' }
  }).toArray();

  const removedBatchNames = new Set<string>();
  for (const b of courseBatches) {
    if (b.name) {
      tokensToRemove.add(b.name.toLowerCase());
      removedBatchNames.add(b.name.toLowerCase());
      tokensToRemove.add(`${rawCourseName} - ${b.name}`.toLowerCase());
    }
  }

  const isTokenMatch = (val: unknown): boolean => {
    if (typeof val !== 'string' || !val) return false;
    const lower = val.trim().toLowerCase();
    if (tokensToRemove.has(lower)) return true;
    for (const t of tokensToRemove) {
      if (lower === t || lower.startsWith(`${t} - `) || lower.startsWith(`${t}:`) || lower.endsWith(`:${t}`)) {
        return true;
      }
    }
    return false;
  };

  const updatedMainCourses = ((studentUser.mainCourses || []) as string[]).filter(
    (c) => typeof c === 'string' && !isTokenMatch(c)
  );
  const updatedReferenceCourses = ((studentUser.referenceCourses || []) as string[]).filter(
    (c) => typeof c === 'string' && !isTokenMatch(c)
  );
  const updatedBatches = ((studentUser.batches || []) as string[]).filter(
    (b) => typeof b === 'string' && !isTokenMatch(b) && !removedBatchNames.has(b.toLowerCase())
  );
  const updatedEnrolled = ((studentUser.enrolledCourses || []) as string[]).filter(
    (c) => typeof c === 'string' && !isTokenMatch(c)
  );
  const updatedAssigned = ((studentUser.assignedCourses || []) as string[]).filter(
    (c) => typeof c === 'string' && !isTokenMatch(c)
  );

  const now = Date.now();
  const updateSet: Record<string, unknown> = {
    mainCourses: updatedMainCourses,
    referenceCourses: updatedReferenceCourses,
    batches: updatedBatches,
    enrolledCourses: updatedEnrolled,
    assignedCourses: updatedAssigned,
    updatedAt: now,
  };

  if (typeof studentUser.batch === 'string' && (isTokenMatch(studentUser.batch) || removedBatchNames.has(studentUser.batch.toLowerCase()))) {
    updateSet.batch = updatedBatches[0] || '';
  }
  if (typeof studentUser.referenceCourse === 'string' && isTokenMatch(studentUser.referenceCourse)) {
    updateSet.referenceCourse = updatedMainCourses[0] || '';
  }

  await usersCol.updateOne(userFilter as Filter<User>, {
    $set: updateSet as unknown as UpdateFilter<User>['$set']
  });

  // Remove student from mentorFolders in courses collection
  if (courseDoc && courseDoc._id && Array.isArray(courseDoc.mentorFolders)) {
    for (const f of courseDoc.mentorFolders) {
      await coursesCol.updateOne(
        { _id: courseDoc._id, 'mentorFolders.id': f.id },
        {
          $pull: {
            'mentorFolders.$.assignedStudentEmails': studentUser.email.toLowerCase(),
            'mentorFolders.$.enrolledStudents': studentUser.email.toLowerCase(),
            'mentorFolders.$.assignedStudentIds': (studentUser._id?.toString() || userId)
          } as unknown as Record<string, unknown>
        } as unknown as UpdateFilter<Course>
      ).catch(() => null);
    }
  }

  // Remove student from batches collection for this course
  if (studentUser.email) {
    await batchesCol.updateMany(
      { courseName: { $regex: `^${cleanTarget.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } },
      {
        $pull: {
          studentEmails: studentUser.email.toLowerCase(),
          ...(studentUser.name ? { studentNames: studentUser.name } : {})
        } as unknown as Record<string, unknown>
      } as unknown as UpdateFilter<Record<string, unknown>>
    ).catch(() => null);
  }

  return NextResponse.json({
    success: true,
    message: `Successfully revoked access to "${rawCourseName}" for ${studentUser.name}`,
    revokedCourse: rawCourseName,
    remainingCourses: updatedMainCourses,
    remainingBatches: updatedBatches,
  });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id?: string; userId?: string }> }
) {
  try {
    const p = await params;
    const userId = p.id || p.userId;
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json(
        { error: authResult.error || 'Forbidden: Admin access required' },
        { status: authResult.status || 403 }
      );
    }

    let courseName = '';
    let studentEmail = '';

    const url = new URL(req.url);
    courseName = url.searchParams.get('course') || url.searchParams.get('courseName') || '';

    try {
      const body = await req.json();
      if (body.courseName || body.course) courseName = body.courseName || body.course;
      if (body.email) studentEmail = body.email;
    } catch {
      // Body may be empty if params were passed via URL
    }

    return executeRevokeCourse(userId, courseName, studentEmail);
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error';
    console.error('Error revoking course from student:', error);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}

