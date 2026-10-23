import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { ExamSubmission } from '@/lib/server/types';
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
    const { score, status } = body;

    const subCol = await getCollection<ExamSubmission>('exam_submissions');
    let filter: any = {};
    try {
      filter = { _id: new ObjectId(subId) };
    } catch {
      filter = { id: subId };
    }

    await subCol.updateOne(filter, {
      $set: {
        score: score ? Number(score) : 0,
        status: status || 'EVALUATED',
      },
    });

    return NextResponse.json({ success: true, score });
  } catch (error: any) {
    console.error('Error reviewing exam submission:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
