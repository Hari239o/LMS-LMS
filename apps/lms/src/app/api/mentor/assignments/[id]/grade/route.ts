import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { enforceRbacPermission } from '@/lib/server/rbac';
import { AssignmentSubmission } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const rbacDenied = await enforceRbacPermission(authResult.user, 'p5');
    if (rbacDenied) return rbacDenied;

    const body = await req.json();
    const { grade, feedback } = body;

    const assignmentsCol = await getCollection<AssignmentSubmission>('assignment_submissions');
    let filter: any = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { id };
    }

    await assignmentsCol.updateOne(filter, {
      $set: {
        grade,
        feedback,
        status: 'GRADED',
        gradedAt: Date.now(),
      },
    });

    return NextResponse.json({ success: true, grade, feedback, status: 'GRADED' });
  } catch (error: any) {
    console.error('Error grading assignment:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
