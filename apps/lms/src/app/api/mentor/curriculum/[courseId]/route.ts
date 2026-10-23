import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Course } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;
    const coursesCol = await getCollection<Course>('courses');
    let filter: any = {};
    try {
      filter = { _id: new ObjectId(courseId) };
    } catch {
      filter = { id: courseId };
    }

    const course = await coursesCol.findOne(filter);
    return NextResponse.json(
      (course as any)?.curriculum || [
        {
          module: 'Module 1: Foundations',
          lessons: ['Introduction & Overview', 'Architecture Basics', 'Lab 1: Environment Setup'],
        },
        {
          module: 'Module 2: Advanced Topics',
          lessons: ['Data Structures & State', 'Async Workflows', 'Lab 2: Production Deployments'],
        },
      ]
    );
  } catch (error: any) {
    console.error('Error fetching curriculum:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { courseId } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const coursesCol = await getCollection<Course>('courses');
    let filter: any = {};
    try {
      filter = { _id: new ObjectId(courseId) };
    } catch {
      filter = { id: courseId };
    }

    await coursesCol.updateOne(filter, {
      $set: { curriculum: body, updatedAt: Date.now() } as any,
    });

    return NextResponse.json({ success: true, curriculum: body });
  } catch (error: any) {
    console.error('Error updating curriculum:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
