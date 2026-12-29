import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { User } from '@/lib/server/types';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json(
        { error: authResult.error || 'Forbidden' },
        { status: authResult.status || 403 }
      );
    }

    const url = new URL(req.url);
    const roleParam = url.searchParams.get('role');
    const statusParam = url.searchParams.get('status');
    const searchParam = url.searchParams.get('search');

    const usersCol = await getCollection<User>('users');

    const query: Record<string, unknown> = {};

    // In users section, strictly focus on registered students
    if (roleParam && roleParam !== 'ALL') {
      if (roleParam === 'STUDENT') {
        query.role = { $in: ['STUDENT', 'student', 'ROLE_STUDENT'] };
      } else if (roleParam === 'MENTOR') {
        query.role = { $in: ['MENTOR', 'mentor', 'ROLE_MENTOR', 'Mentor'] };
      } else if (roleParam === 'ADMIN') {
        query.role = { $in: ['ADMIN', 'admin', 'ROLE_ADMIN', 'Admin'] };
      } else {
        query.role = roleParam;
      }
    } else {
      // Default to students
      query.role = { $in: ['STUDENT', 'student', 'ROLE_STUDENT'] };
    }

    if (statusParam && statusParam !== 'ALL') {
      query.status = statusParam;
    }

    if (searchParam && searchParam.trim()) {
      const regex = { $regex: searchParam.trim(), $options: 'i' };
      query.$or = [{ name: regex }, { email: regex }, { mobile: regex }, { phone: regex }, { batch: regex }, { cohort: regex }];
    }

    const users = await usersCol.find(query).sort({ createdAt: -1 }).toArray();

    const normalized = users.map((u) => {
      const resolvedMobile = String(
        u.mobile || u.phone || (u as { mobileNumber?: string }).mobileNumber || ''
      ).trim();
      const copy = {
        ...u,
        id: u.id || u._id?.toString(),
        mobile: resolvedMobile,
        phone: resolvedMobile,
        enrolledCourses: Array.isArray(u.enrolledCourses) ? u.enrolledCourses : [],
        enrolledCoursesCount: u.enrolledCourses?.length || 0,
        batch: (u as { batch?: string }).batch || '',
        cohort: u.cohort || '2026-A',
        learningHours: u.learningHours || 0,
        status: u.status || 'Active',
      };
      delete copy.passwordHash;
      return copy;
    });

    return NextResponse.json(normalized, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      },
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error';
    console.error('Error fetching all users:', error);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
