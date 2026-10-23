import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Course, MentorFolder } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export function extractDriveFolderId(urlOrId?: string): string {
  if (!urlOrId || !urlOrId.trim()) return '';
  const trimmed = urlOrId.trim();
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch && folderMatch[1]) return folderMatch[1];
  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch && fileMatch[1]) return fileMatch[1];
  const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch && idMatch[1]) return idMatch[1];
  return trimmed;
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { folderName, mentorName, mentorEmail, driveFolderUrl, driveLink, month } = body;

    if (!folderName || !folderName.trim()) {
      return NextResponse.json({ error: 'Subfolder name (e.g. Month / Mentor Batch) is required' }, { status: 400 });
    }

    const coursesCol = await getCollection<Course>('courses');
    let filter: any = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { id };
    }

    const course = await coursesCol.findOne(filter);
    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const rawDrive = driveFolderUrl || driveLink || '';
    const folderId = extractDriveFolderId(rawDrive);

    const newFolder: MentorFolder = {
      id: `mf-${Date.now()}`,
      name: folderName.trim(),
      mentorName: mentorName?.trim() || 'Assigned Mentor',
      mentorEmail: mentorEmail?.trim() || 'mentor@geonixa.com',
      month: month?.trim() || new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }),
      driveFolderUrl: rawDrive ? (rawDrive.startsWith('http') ? rawDrive : `https://drive.google.com/drive/folders/${folderId}`) : '',
      driveFolderId: folderId,
      classes: [
        {
          id: `cls-${Date.now()}-1`,
          classNumber: 1,
          title: `Class 1: ${folderName.trim()} Orientation & Fundamentals`,
          duration: '45m',
          description: `Lecture video fetched from Google Drive: ${rawDrive || 'Drive Directory'}`,
          driveUrl: rawDrive || undefined,
          videoUrl: rawDrive ? (rawDrive.includes('/preview') ? rawDrive : rawDrive.replace('/view', '/preview')) : undefined,
          status: 'PUBLISHED',
          date: 'Orientation'
        }
      ],
      createdAt: Date.now()
    };

    await coursesCol.updateOne(filter, {
      $push: { mentorFolders: newFolder as any },
      $set: { updatedAt: Date.now() }
    });

    const updated = await coursesCol.findOne(filter);
    return NextResponse.json({
      success: true,
      folder: newFolder,
      course: { ...updated, id: updated?.id || updated?._id?.toString() }
    });
  } catch (error: any) {
    console.error('Error adding subfolder:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const folderId = searchParams.get('folderId');
    if (!folderId) {
      return NextResponse.json({ error: 'folderId query param is required' }, { status: 400 });
    }

    const coursesCol = await getCollection<Course>('courses');
    let filter: any = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { id };
    }

    await coursesCol.updateOne(filter, {
      $pull: { mentorFolders: { id: folderId } as any },
      $set: { updatedAt: Date.now() }
    });

    const updated = await coursesCol.findOne(filter);
    return NextResponse.json({
      success: true,
      course: { ...updated, id: updated?.id || updated?._id?.toString() }
    });
  } catch (error: any) {
    console.error('Error deleting subfolder:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { folderId, studentIds, studentEmails } = body;

    if (!folderId) {
      return NextResponse.json({ error: 'folderId is required' }, { status: 400 });
    }

    const coursesCol = await getCollection<Course>('courses');
    const usersCol = await getCollection<any>('users');

    let filter: any = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { id };
    }

    const course = await coursesCol.findOne(filter);
    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const validStudentIds: string[] = Array.isArray(studentIds) ? studentIds : [];
    const validStudentEmails: string[] = Array.isArray(studentEmails) ? studentEmails.map((e: string) => e.toLowerCase()) : [];

    // Find the folder
    const targetFolder = course.mentorFolders?.find((f) => f.id === folderId);
    if (!targetFolder) {
      return NextResponse.json({ error: 'Subfolder not found' }, { status: 404 });
    }

    // Update folder within course
    await coursesCol.updateOne(
      { ...filter, 'mentorFolders.id': folderId },
      {
        $set: {
          'mentorFolders.$.assignedStudentIds': validStudentIds,
          'mentorFolders.$.assignedStudentEmails': validStudentEmails,
          updatedAt: Date.now()
        }
      }
    );

    const courseTitle = course.title || course.name || 'Course';
    const courseIdStr = course._id?.toString() || course.id || id;
    const folderIdentifiers = [
      courseIdStr,
      courseTitle,
      folderId,
      targetFolder.name,
      `${courseTitle} - ${targetFolder.name}`,
      `${courseIdStr}:${folderId}`
    ];

    // Grant access to selected students
    if (validStudentEmails.length > 0 || validStudentIds.length > 0) {
      const studentFilters: any[] = [];
      if (validStudentEmails.length > 0) {
        studentFilters.push({ email: { $in: validStudentEmails } });
      }
      if (validStudentIds.length > 0) {
        studentFilters.push({
          $or: validStudentIds.map((sid) => {
            try {
              return { _id: new ObjectId(sid) };
            } catch {
              return { id: sid };
            }
          })
        });
      }

      await usersCol.updateMany(
        { $or: studentFilters },
        {
          $addToSet: {
            enrolledCourses: { $each: folderIdentifiers }
          },
          $set: { updatedAt: Date.now() }
        }
      );
    }

    // Update course enrolled count
    const totalEnrolledAcrossFolders = new Set(
      course.mentorFolders?.flatMap((f) => (f.id === folderId ? validStudentEmails : f.assignedStudentEmails || [])) || []
    ).size;

    await coursesCol.updateOne(filter, {
      $set: { enrolledCount: totalEnrolledAcrossFolders }
    });

    const updated = await coursesCol.findOne(filter);
    return NextResponse.json({
      success: true,
      message: `Assigned ${validStudentEmails.length} students to subfolder "${targetFolder.name}"`,
      course: { ...updated, id: updated?.id || updated?._id?.toString() }
    });
  } catch (error: any) {
    console.error('Error assigning students to subfolder:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

