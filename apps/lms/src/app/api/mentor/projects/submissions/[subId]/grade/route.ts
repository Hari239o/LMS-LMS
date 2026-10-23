import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { ProjectSubmission } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ subId: string }> }
) {
  try {
    const { subId } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { feedback, status } = body;

    const subCol = await getCollection<ProjectSubmission>('project_submissions');
    let filter: any = {};
    try {
      filter = { _id: new ObjectId(subId) };
    } catch {
      filter = { id: subId };
    }

    await subCol.updateOne(filter, {
      $set: {
        feedback,
        status: status || 'REVIEWED',
      },
    });

    return NextResponse.json({ success: true, feedback });
  } catch (error: any) {
    console.error('Error grading project:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
