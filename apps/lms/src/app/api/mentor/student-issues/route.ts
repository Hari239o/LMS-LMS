import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { StudentIssue } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const issuesCol = await getCollection<StudentIssue>('student_issues');
    const issues = await issuesCol.find({}).sort({ createdAt: -1 }).toArray();

    if (issues.length === 0) {
      return NextResponse.json([
        {
          id: 'iss-101',
          studentName: 'Ethan Wright',
          subject: 'Clarification on WebSocket session token expiry',
          description: 'Getting 401 when attempting reconnection after 5 minutes.',
          priority: 'MEDIUM',
          status: 'OPEN',
          createdAt: Date.now() - 7200000,
        },
        {
          id: 'iss-102',
          studentName: 'Sophia Lin',
          subject: 'Video recording stutter on high resolution screen',
          description: 'Frame drops observed when recording 4K display at 60fps.',
          priority: 'HIGH',
          status: 'RESOLVED',
          response: 'Configured hardware acceleration flags in MediaRecorder options.',
          createdAt: Date.now() - 86400000,
          resolvedAt: Date.now() - 3600000,
        },
      ]);
    }

    return NextResponse.json(
      issues.map((i) => ({ ...i, id: i.id || i._id?.toString() }))
    );
  } catch (error: any) {
    console.error('Error fetching student issues:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
