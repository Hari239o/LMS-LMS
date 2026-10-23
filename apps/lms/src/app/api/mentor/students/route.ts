import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { User } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const usersCol = await getCollection<User>('users');
    const students = await usersCol
      .find({
        role: { $in: ['STUDENT', 'ROLE_STUDENT'] },
      })
      .sort({ createdAt: -1 })
      .toArray();

    const normalized = students.map((s) => ({
      id: s.id || s._id?.toString(),
      name: s.name,
      email: s.email,
      cohort: s.cohort || '2026-A',
      learningHours: s.learningHours || 148,
      status: s.status || 'Active',
      enrolledCourses: s.enrolledCourses || [],
    }));

    return NextResponse.json(normalized);
  } catch (error: any) {
    console.error('Error fetching mentor students:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
