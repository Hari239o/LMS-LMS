import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Course } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString();

    const coursesCol = await getCollection<Course>('courses');
    const courses = await coursesCol
      .find({
        $or: [{ mentorId: userId }, { instructor: user.name }],
      })
      .sort({ createdAt: -1 })
      .toArray();

    const normalized = courses.map((c) => ({
      ...c,
      id: c.id || c._id?.toString(),
    }));

    return NextResponse.json(normalized);
  } catch (error: any) {
    console.error('Error fetching mentor courses:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const body = await req.json();
    const { title, name, description, code, thumbnail } = body;

    const courseTitle = title || name;
    if (!courseTitle) {
      return NextResponse.json({ error: 'Course title is required' }, { status: 400 });
    }

    const coursesCol = await getCollection<Course>('courses');
    const now = Date.now();

    const courseDoc: Course = {
      title: courseTitle.trim(),
      code: code || `CRS-${Math.floor(100 + Math.random() * 900)}`,
      instructor: user.name || 'Mentor',
      description: description || 'Practical hands-on curriculum with mentor guidance.',
      thumbnail: thumbnail || null,
      mentorId: user.id || user._id?.toString(),
      enrolledCount: 0,
      status: 'Active',
      createdAt: now,
      updatedAt: now,
    };

    const res = await coursesCol.insertOne(courseDoc);
    const id = res.insertedId.toString();

    return NextResponse.json({
      ...courseDoc,
      id,
    });
  } catch (error: any) {
    console.error('Error creating mentor course:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
