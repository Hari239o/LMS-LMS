import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { enforceRbacPermission } from '@/lib/server/rbac';
import { Course, CourseClass, MentorFolder } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export function parseGoogleDriveUrl(urlOrId?: string): { fileId?: string; previewUrl?: string; originalUrl?: string; streamUrl?: string } {
  if (!urlOrId || !urlOrId.trim()) return {};
  const trimmed = urlOrId.trim();
  
  // YouTube URLs
  const ytMatch = trimmed.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
  if (ytMatch && ytMatch[1]) {
    return {
      fileId: ytMatch[1],
      previewUrl: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0&autoplay=1`,
      originalUrl: trimmed
    };
  }

  // Vimeo URLs
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?([0-9]+)/i);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      fileId: vimeoMatch[1],
      previewUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
      originalUrl: trimmed
    };
  }

  // Google Drive: https://drive.google.com/file/d/{id}/...
  const fileDMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]{15,100})/);
  if (fileDMatch && fileDMatch[1]) {
    const fileId = fileDMatch[1];
    return {
      fileId,
      previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      streamUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
      originalUrl: trimmed
    };
  }

  // Google Drive: https://drive.google.com/open?id={id} or uc?id={id}
  const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{15,100})/);
  if (idParamMatch && idParamMatch[1]) {
    const fileId = idParamMatch[1];
    return {
      fileId,
      previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      streamUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
      originalUrl: trimmed
    };
  }

  // Raw Google Drive file ID
  if (/^[a-zA-Z0-9_-]{20,80}$/.test(trimmed)) {
    return {
      fileId: trimmed,
      previewUrl: `https://drive.google.com/file/d/${trimmed}/preview`,
      streamUrl: `https://drive.google.com/uc?export=download&id=${trimmed}`,
      originalUrl: `https://drive.google.com/file/d/${trimmed}/view`
    };
  }

  return { originalUrl: trimmed, previewUrl: trimmed, streamUrl: trimmed };
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN', 'ROLE_MENTOR', 'MENTOR']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const rbacDenied = await enforceRbacPermission(authResult.user, 'p3');
    if (rbacDenied) return rbacDenied;

    const body = await req.json();
    const { folderId, title, duration, description, videoUrl, driveUrl, notes, notesPdfUrl, notesPdfName, resourceUrl, order } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: 'Class title is required' }, { status: 400 });
    }

    const coursesCol = await getCollection<Course>('courses');
    let filter: Record<string, unknown> = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { id };
    }

    const course = await coursesCol.findOne(filter);
    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const mentorFolders: MentorFolder[] = course.mentorFolders || [];
    
    // Find target folder or default to first folder
    let targetFolder = mentorFolders.find(f => f.id === folderId);
    if (!targetFolder && mentorFolders.length > 0) {
      targetFolder = mentorFolders[0];
    } else if (!targetFolder) {
      targetFolder = {
        id: `mf-${Date.now()}`,
        name: `mentor-1 ${course.title || 'course'}`,
        mentorName: course.instructor || 'Faculty Mentor',
        classes: [],
        createdAt: Date.now()
      };
      mentorFolders.push(targetFolder);
    }

    const existingClasses = targetFolder.classes || [];
    const nextClassNumber = existingClasses.length + 1;
    const formattedTitle = title.trim();

    // Parse Google Drive input
    const driveInfo = parseGoogleDriveUrl(driveUrl || videoUrl);
    const finalVideoUrl = driveInfo.previewUrl || videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

    const newClass: CourseClass = {
      id: `class-${Date.now()}`,
      classNumber: order !== undefined ? parseInt(order) : nextClassNumber,
      order: order !== undefined ? parseInt(order) : nextClassNumber,
      title: formattedTitle,
      duration: duration?.trim() || '',
      description: description?.trim() || 'Class curriculum lecture and materials.',
      videoUrl: finalVideoUrl,
      driveUrl: driveInfo.originalUrl || (driveInfo.fileId ? `https://drive.google.com/file/d/${driveInfo.fileId}/view` : undefined),
      driveFileId: driveInfo.fileId,
      notes: notes?.trim() || '',
      notesPdfUrl: notesPdfUrl?.trim() || '',
      notesPdfName: notesPdfName?.trim() || '',
      resourceUrl: resourceUrl?.trim() || '',
      status: 'Upcoming',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      createdAt: Date.now()
    };

    targetFolder.classes = [...existingClasses, newClass];

    await coursesCol.updateOne(filter, {
      $set: { 
        mentorFolders: mentorFolders,
        updatedAt: Date.now() 
      }
    });

    const updated = await coursesCol.findOne(filter);
    return NextResponse.json({
      success: true,
      class: newClass,
      course: { ...updated, id: updated?.id || updated?._id?.toString() }
    });
  } catch (error: unknown) {
    console.error('Error adding class to course folder:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN', 'ROLE_MENTOR', 'MENTOR']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const rbacDenied = await enforceRbacPermission(authResult.user, 'p3');
    if (rbacDenied) return rbacDenied;

    const body = await req.json();
    const { folderId, classId, title, duration, description, driveUrl, videoUrl, status, notes, notesPdfUrl, notesPdfName, resourceUrl, order } = body;

    if (!classId) {
      return NextResponse.json({ error: 'classId is required' }, { status: 400 });
    }

    const coursesCol = await getCollection<Course>('courses');
    let filter: Record<string, unknown> = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { id };
    }

    const course = await coursesCol.findOne(filter);
    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const driveInfo = parseGoogleDriveUrl(driveUrl || videoUrl);

    const mentorFolders: MentorFolder[] = (course.mentorFolders || []).map(folder => {
      if (!folderId || folder.id === folderId) {
        return {
          ...folder,
          classes: (folder.classes || []).map(cls => {
            if (cls.id === classId) {
              return {
                ...cls,
                ...(title ? { title: title.trim() } : {}),
                ...(duration ? { duration: duration.trim() } : {}),
                ...(description ? { description: description.trim() } : {}),
                ...(notes !== undefined ? { notes: notes.trim() } : {}),
                ...(notesPdfUrl !== undefined ? { notesPdfUrl: notesPdfUrl.trim() } : {}),
                ...(notesPdfName !== undefined ? { notesPdfName: notesPdfName.trim() } : {}),
                ...(resourceUrl !== undefined ? { resourceUrl: resourceUrl.trim() } : {}),
                ...(order !== undefined ? { order: parseInt(order), classNumber: parseInt(order) } : {}),
                ...(status ? { status } : {}),
                ...(driveInfo.previewUrl ? { videoUrl: driveInfo.previewUrl } : {}),
                ...(driveInfo.originalUrl ? { driveUrl: driveInfo.originalUrl } : {}),
                ...(driveInfo.fileId ? { driveFileId: driveInfo.fileId } : {})
              };
            }
            return cls;
          })
        };
      }
      return folder;
    });

    await coursesCol.updateOne(filter, {
      $set: { 
        mentorFolders: mentorFolders,
        updatedAt: Date.now() 
      }
    });

    const updated = await coursesCol.findOne(filter);
    return NextResponse.json({
      success: true,
      course: { ...updated, id: updated?.id || updated?._id?.toString() }
    });
  } catch (error: unknown) {
    console.error('Error updating class:', error);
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
    const classId = searchParams.get('classId');
    const folderId = searchParams.get('folderId');

    if (!classId) {
      return NextResponse.json({ error: 'classId is required' }, { status: 400 });
    }

    const coursesCol = await getCollection<Course>('courses');
    let filter: Record<string, unknown> = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { id };
    }

    const course = await coursesCol.findOne(filter);
    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const mentorFolders: MentorFolder[] = (course.mentorFolders || []).map(folder => {
      if (!folderId || folder.id === folderId) {
        return {
          ...folder,
          classes: (folder.classes || []).filter(c => c.id !== classId)
        };
      }
      return folder;
    });

    await coursesCol.updateOne(filter, {
      $set: { 
        mentorFolders: mentorFolders,
        updatedAt: Date.now() 
      }
    });

    return NextResponse.json({ success: true, message: 'Class removed successfully' });
  } catch (error: unknown) {
    console.error('Error removing class:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
