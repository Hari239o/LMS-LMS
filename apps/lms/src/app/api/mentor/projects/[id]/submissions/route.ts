import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { ProjectSubmission } from '@/lib/server/types';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const subCol = await getCollection<ProjectSubmission>('project_submissions');
    const subs = await subCol.find({ projectBriefId: id }).toArray();

    return NextResponse.json(
      subs.map((s) => ({ ...s, id: s.id || s._id?.toString() }))
    );
  } catch (error: any) {
    console.error('Error fetching project submissions:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
