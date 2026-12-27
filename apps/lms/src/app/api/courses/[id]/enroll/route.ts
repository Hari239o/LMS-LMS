import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { enforceRbacPermission } from '@/lib/server/rbac';
import { Course, User } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await authenticateRequest(req);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Unauthorized' }, { status: 401 });
    }

    const rbacDenied = await enforceRbacPermission(authResult.user, 'p8');
    if (rbacDenied) return rbacDenied;

    const user = authResult.user;
    const coursesCol = await getCollection<Course>('courses');
    const usersCol = await getCollection<User>('users');

    let courseFilter: any = {};
    try {
      courseFilter = { _id: new ObjectId(id) };
    } catch {
      courseFilter = { id };
    }

    const course = await coursesCol.findOne(courseFilter);
    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    // Add course to user's enrolledCourses
    const userFilter = user._id ? { _id: user._id } : { email: user.email };
    await usersCol.updateOne(userFilter as any, {
      $addToSet: { enrolledCourses: id } as any,
      $set: { updatedAt: Date.now() },
    } as any);

    // Increment course enrolled count
    await coursesCol.updateOne(courseFilter, {
      $inc: { enrolledCount: 1 } as any,
    });

    return NextResponse.json({ success: true, message: 'Enrolled successfully' });
  } catch (error: any) {
    console.error('Error enrolling in course:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
