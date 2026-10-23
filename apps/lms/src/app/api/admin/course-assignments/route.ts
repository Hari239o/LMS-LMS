import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { AssignmentSubmission } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const assignmentsCol = await getCollection<AssignmentSubmission>('assignment_submissions');
    const assignments = await assignmentsCol.find({}).sort({ submittedAt: -1 }).toArray();

    return NextResponse.json(
      assignments.map((a) => ({ ...a, id: a.id || a._id?.toString() }))
    );
  } catch (error: any) {
    console.error('Error fetching course assignments:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
