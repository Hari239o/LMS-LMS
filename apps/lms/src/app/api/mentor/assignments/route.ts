import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { AssignmentSubmission } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const assignmentsCol = await getCollection<AssignmentSubmission>('assignment_submissions');
    const assignments = await assignmentsCol.find({}).sort({ submittedAt: -1 }).toArray();

    if (assignments.length === 0) {
      // Seed default sample data for UI verification
      return NextResponse.json([
        {
          id: 'asg-001',
          assignmentTitle: 'Responsive Portfolio Architecture',
          studentName: 'Alex Morgan',
          courseTitle: 'Full-Stack Next.js 16 Masterclass',
          submissionUrl: 'https://github.com/student/portfolio-nextjs',
          status: 'SUBMITTED',
          submittedAt: Date.now() - 3600000,
        },
        {
          id: 'asg-002',
          assignmentTitle: 'Database Sharding & Aggregation Lab',
          studentName: 'Priya Patel',
          courseTitle: 'Enterprise System Design',
          submissionUrl: 'https://github.com/student/db-sharding-lab',
          grade: 95,
          feedback: 'Exceptional index optimization and pipeline strategy.',
          status: 'GRADED',
          submittedAt: Date.now() - 86400000,
        },
      ]);
    }

    const normalized = assignments.map((a) => ({
      ...a,
      id: a.id || a._id?.toString(),
    }));

    return NextResponse.json(normalized);
  } catch (error: any) {
    console.error('Error fetching assignments:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
