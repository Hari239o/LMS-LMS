import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Course } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN', 'ROLE_MENTOR', 'MENTOR']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userRole = (user.role || '').toUpperCase();
    const isAdmin = userRole === 'ADMIN' || userRole === 'ROLE_ADMIN';
    const userEmail = (user.email || '').toLowerCase().trim();
    const userName = (user.name || '').toLowerCase().trim();
    const userId = user.id || user._id?.toString();

    const coursesCol = await getCollection<Course>('courses');
    const courses = await coursesCol.find({}).sort({ createdAt: -1 }).toArray();

    if (isAdmin) {
      return NextResponse.json(
        courses.map((c) => ({ ...c, id: c.id || c._id?.toString() }))
      );
    }

    // Mentor individual access: only return courses that contain their assigned sub-courses
    const filteredCourses = courses
      .map((c) => {
        const myFolders = (c.mentorFolders || []).filter((f) => {
          const fMentorEmail = (f.mentorEmail || '').toLowerCase().trim();
          const fMentorName = (f.mentorName || '').toLowerCase().trim();
          const fMentorId = (f as { mentorId?: string }).mentorId || '';
          return (
            (fMentorEmail && fMentorEmail === userEmail) ||
            (fMentorName && fMentorName === userName) ||
            (fMentorId && fMentorId === userId) ||
            (c.instructor && c.instructor.toLowerCase().trim() === userName)
          );
        });

        if (myFolders.length === 0 && c.instructor?.toLowerCase().trim() !== userName) {
          return null;
        }

        return {
          ...c,
          id: c.id || c._id?.toString(),
          mentorFolders: myFolders,
        };
      })
      .filter(Boolean);

    return NextResponse.json(filteredCourses);
  } catch (error: unknown) {
    console.error('Error fetching course catalog:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
