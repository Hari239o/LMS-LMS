import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Course } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const coursesCol = await getCollection<Course>('courses');
    const courses = await coursesCol.find({}).sort({ createdAt: -1 }).toArray();

    return NextResponse.json(
      courses.map((c) => ({ ...c, id: c.id || c._id?.toString() }))
    );
  } catch (error: any) {
    console.error('Error fetching course catalog:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
