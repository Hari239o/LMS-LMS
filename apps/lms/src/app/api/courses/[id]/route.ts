import { NextResponse } from 'next/server';
import { getCollection, getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { getStudentEnrollmentContext, sanitizeCourseForViewer, attachCourseStreamTickets } from '@/lib/server/course-access';
import { getGoogleDriveAccessTokenEdge, sealDriveToken } from '@/lib/server/stream-token';
import { Course } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export const dynamic = 'force-dynamic';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await authenticateRequest(req).catch(() => ({
      authenticated: false,
      user: null,
    }));
    const viewer = authResult.authenticated && authResult.user ? authResult.user : null;

    const db = await getDb();
    const coursesCol = db.collection<Course>('courses');
    let filter: Record<string, unknown> = {};
    if (ObjectId.isValid(id) && id.length === 24) {
      filter = { _id: new ObjectId(id) };
    } else {
      const escaped = id.replace(/-/g, ' ').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter = {
        $or: [
          { id },
          { code: id },
          { title: { $regex: new RegExp(`^${escaped}$`, 'i') } },
          { name: { $regex: new RegExp(`^${escaped}$`, 'i') } },
        ]
      };
    }

    const course = await coursesCol.findOne(filter);
    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const ctx = await getStudentEnrollmentContext(db, viewer);
    const sanitized = sanitizeCourseForViewer(course, ctx);
    const withTickets = await attachCourseStreamTickets(sanitized, ctx);

    const res = NextResponse.json(withTickets, {
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    });

    // Pre-seal Google Drive OAuth token for /api/video-stream so Edge video requests skip OAuth round-trips
    if (withTickets.hasAccess) {
      const driveTok = await getGoogleDriveAccessTokenEdge().catch(() => null);
      if (driveTok?.token) {
        const sealed = await sealDriveToken(driveTok.token, driveTok.expiresAt);
        if (sealed) {
          res.cookies.set('vs_gt', sealed, {
            httpOnly: true,
            sameSite: 'lax',
            path: '/api/video-stream',
            maxAge: 2400,
          });
        }
      }
    }

    return res;
  } catch (error: unknown) {
    console.error('Error fetching course:', error);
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

    const body = await req.json();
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

    const updateFields: any = { updatedAt: Date.now() };
    if (body.title || body.name) updateFields.title = body.title || body.name;
    if (body.description) updateFields.description = body.description;
    if (body.instructor) updateFields.instructor = body.instructor;
    if (body.thumbnail) updateFields.thumbnail = body.thumbnail;
    if (body.code) updateFields.code = body.code;

    await coursesCol.updateOne(filter, { $set: updateFields });
    const updated = await coursesCol.findOne(filter);

    return NextResponse.json({
      ...updated,
      id: updated?.id || updated?._id?.toString(),
    });
  } catch (error: any) {
    console.error('Error updating course:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN', 'ROLE_MENTOR', 'MENTOR']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const coursesCol = await getCollection<Course>('courses');
    let filter: Record<string, unknown> = {};
    if (ObjectId.isValid(id)) {
      filter = { _id: new ObjectId(id) };
    } else {
      filter = { id };
    }

    const course = await coursesCol.findOne(filter);
    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const isAdmin = String(authResult.user.role || '').toUpperCase().includes('ADMIN');
    const callerId = authResult.user.id || authResult.user._id?.toString() || '';
    if (!isAdmin && (!course.mentorId || course.mentorId !== callerId)) {
      return NextResponse.json({ error: 'Forbidden: Only admins or the course creator can delete this course' }, { status: 403 });
    }

    await coursesCol.deleteOne(filter);
    return NextResponse.json({ success: true, message: 'Course deleted' });
  } catch (error: any) {
    console.error('Error deleting course:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
