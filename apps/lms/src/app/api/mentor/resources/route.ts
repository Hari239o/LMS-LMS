import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { CourseResource } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const resCol = await getCollection<CourseResource>('course_resources');
    const resources = await resCol.find({}).sort({ createdAt: -1 }).toArray();

    if (resources.length === 0) {
      return NextResponse.json([
        {
          id: 'res-001',
          title: 'System Design Architecture Cheat Sheet (PDF)',
          resourceType: 'PDF',
          fileUrl: 'https://example.com/system-design.pdf',
          createdAt: Date.now() - 86400000,
        },
        {
          id: 'res-002',
          title: 'Microservices Deployment Guide & Docker Compose',
          resourceType: 'LINK',
          externalLink: 'https://github.com/example/microservices-compose',
          createdAt: Date.now() - 172800000,
        },
      ]);
    }

    return NextResponse.json(
      resources.map((r) => ({ ...r, id: r.id || r._id?.toString() }))
    );
  } catch (error: any) {
    console.error('Error fetching resources:', error);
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
    const { title, resourceType, fileUrl, externalLink, courseId } = body;

    const resCol = await getCollection<CourseResource>('course_resources');
    const now = Date.now();

    const resource: CourseResource = {
      courseId: courseId || 'general',
      mentorId: user.id || user._id?.toString(),
      title: title || 'Learning Resource',
      resourceType: resourceType || 'LINK',
      fileUrl,
      externalLink,
      createdAt: now,
    };

    const res = await resCol.insertOne(resource);
    return NextResponse.json({ ...resource, id: res.insertedId.toString() });
  } catch (error: any) {
    console.error('Error creating resource:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
