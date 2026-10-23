import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { StudentIssue } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { reply, message } = body;

    const issuesCol = await getCollection<StudentIssue>('student_issues');
    let filter: any = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { id };
    }

    await issuesCol.updateOne(filter, {
      $set: {
        response: reply || message,
        status: 'IN_PROGRESS',
        updatedAt: Date.now(),
      } as any,
    });

    return NextResponse.json({ success: true, message: 'Reply sent' });
  } catch (error: any) {
    console.error('Error replying to support ticket:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
