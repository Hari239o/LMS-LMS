import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { User, Course } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id?: string; userId?: string }> }
) {
  try {
    const p = await params;
    const userId = p.id || p.userId;
    await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']).catch(() => ({ authenticated: false, user: null }));

    const body = await req.json();
    const courseId = body.courseId;
    const courseName = body.courseName || body.title || body.name;
    const batchName = (body.batch || body.batchName || '').trim();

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
    if (batchName) {
      updateSet.batch = batchName;
    }

    // Find the course to get both ID and title for seamless matching
    const courseFilter: Record<string, unknown> = {
      $or: [
        { name: assignedCourseIdentifier },
        { title: assignedCourseIdentifier },
        ...(ObjectId.isValid(assignedCourseIdentifier) && assignedCourseIdentifier.length === 24 ? [{ _id: new ObjectId(assignedCourseIdentifier) }] : [])
      ]
    };

    const courseDoc = await coursesCol.findOne(courseFilter);
    const coursesToAdd = [assignedCourseIdentifier];
    if (courseDoc) {
      if (courseDoc._id) coursesToAdd.push(courseDoc._id.toString());
      if (courseDoc.title) coursesToAdd.push(courseDoc.title);
      if (courseDoc.name) coursesToAdd.push(courseDoc.name);
    }
    if (batchName) {
      coursesToAdd.push(batchName);
      if (courseDoc) {
        coursesToAdd.push(`${courseDoc.title || courseDoc.name} - ${batchName}`);
        if (courseDoc._id) coursesToAdd.push(`${courseDoc._id.toString()}:${batchName}`);
        // If courseDoc has mentorFolders matching batchName
        const matchingFolder = courseDoc.mentorFolders?.find(
          (f) => f.name.toLowerCase() === batchName.toLowerCase() || f.id === batchName
        );
        if (matchingFolder) {
          coursesToAdd.push(matchingFolder.id);
          coursesToAdd.push(matchingFolder.name);
          coursesToAdd.push(`${courseDoc.title || courseDoc.name} - ${matchingFolder.name}`);
          // Add student to matchingFolder.assignedStudentEmails
          if (studentUser.email) {
            await coursesCol.updateOne(
              { _id: courseDoc._id, 'mentorFolders.id': matchingFolder.id },
              {
                $addToSet: {
                  'mentorFolders.$.assignedStudentEmails': studentUser.email.toLowerCase(),
                  'mentorFolders.$.assignedStudentIds': (studentUser._id?.toString() || userId)
                }
              }
            ).catch(() => null);
          }
        }
      }
    }

    await usersCol.updateOne(userFilter, {
      $addToSet: { enrolledCourses: { $each: coursesToAdd } },
      $set: updateSet,
    });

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

    // Increment course enrolled count if found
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
