import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { ProjectBrief } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const projectsCol = await getCollection<ProjectBrief>('project_briefs');
    const projects = await projectsCol.find({}).sort({ createdAt: -1 }).toArray();

    return NextResponse.json(
      projects.map((p) => ({ ...p, id: p.id || p._id?.toString() }))
    );
  } catch (error: any) {
    console.error('Error fetching projects:', error);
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
    const { title, description, courseId, deadline } = body;

    const projectsCol = await getCollection<ProjectBrief>('project_briefs');
    const now = Date.now();

    const project: ProjectBrief = {
      courseId: courseId || 'general',
      mentorId: user.id || user._id?.toString(),
      title: title || 'Capstone Project: Microservices Architecture',
      description: description || 'Build and deploy an enterprise-grade solution.',
      deadline: deadline || '2026-12-31',
      createdAt: now,
    };

    const res = await projectsCol.insertOne(project);
    return NextResponse.json({ ...project, id: res.insertedId.toString() });
  } catch (error: any) {
    console.error('Error creating project brief:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
