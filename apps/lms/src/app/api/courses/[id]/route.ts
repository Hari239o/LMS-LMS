import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Course } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const coursesCol = await getCollection<Course>('courses');
    let filter: any = {};
    if (ObjectId.isValid(id) && id.length === 24) {
      filter = { _id: new ObjectId(id) };
    } else {
      filter = {
        $or: [
          { id },
          { code: id },
          { title: { $regex: new RegExp(id.replace(/-/g, ' '), 'i') } },
          { name: { $regex: new RegExp(id.replace(/-/g, ' '), 'i') } },
        ]
      };
    }

    let course = await coursesCol.findOne(filter);
    if (!course) {
      // Fallback: Return Web Development or first course
      course = await coursesCol.findOne({
        $or: [
          { title: { $regex: /web dev/i } },
          { name: { $regex: /web dev/i } },
        ]
      });
      if (!course) {
        course = await coursesCol.findOne({});
      }
    }

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    return NextResponse.json({
      ...course,
      id: course.id || course._id?.toString(),
    });
  } catch (error: any) {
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
    let filter: any = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { id };
    }

    await coursesCol.deleteOne(filter);
    return NextResponse.json({ success: true, message: 'Course deleted' });
  } catch (error: any) {
    console.error('Error deleting course:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
