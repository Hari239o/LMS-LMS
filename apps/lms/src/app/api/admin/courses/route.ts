import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { enforceRbacPermission } from '@/lib/server/rbac';
import { Course } from '@/lib/server/types';

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const rbacDenied = await enforceRbacPermission(authResult.user, 'p4');
    if (rbacDenied) return rbacDenied;

    const body = await req.json();
    const { 
      title, 
      name, 
      description, 
      instructor, 
      assignedMentorName, 
      code, 
      thumbnail, 
      imageUrl,
      category,
      level,
      price,
      status,
      mentorFolders
    } = body;

    const courseTitle = title || name;
    if (!courseTitle) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const coursesCol = await getCollection<Course>('courses');
    const now = Date.now();

    const course: Course = {
      title: courseTitle.trim(),
      name: courseTitle.trim(),
      code: code || `CRS-${Math.floor(100 + Math.random() * 900)}`,
      instructor: instructor || assignedMentorName || 'Enterprise Faculty',
      description: description || 'Comprehensive industry-ready course curriculum.',
      thumbnail: thumbnail || imageUrl || null,
      category: category || 'Software Development',
      level: level || 'Intermediate',
      price: typeof price === 'number' ? price : (parseFloat(price) || 0),
      status: status || 'Published',
      enrolledCount: 0,
      mentorFolders: Array.isArray(mentorFolders) ? mentorFolders : [],
      createdAt: now,
      updatedAt: now,
    };

    const res = await coursesCol.insertOne(course);
    return NextResponse.json({ ...course, id: res.insertedId.toString() });
  } catch (error: any) {
    console.error('Error creating admin course:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
