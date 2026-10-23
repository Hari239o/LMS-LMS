import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { StudentIssue } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    // Check mentor_student_issues first (where issues are recorded), then student_issues
    const db = await (await import('@/lib/server/db')).getDb();
    let tickets = await db.collection('mentor_student_issues').find({}).sort({ createdAt: -1 }).toArray().catch(() => []);
    if (!tickets || tickets.length === 0) {
      tickets = await db.collection('student_issues').find({}).sort({ createdAt: -1 }).toArray().catch(() => []);
    }

    return NextResponse.json(
      (tickets || []).map((t: any) => ({
        id: String(t.id || t._id || t.ticketId || ''),
        ticketId: t.ticketId || `SUP-${String(t._id || '').slice(-6)}`,
        studentName: t.student || t.studentName || 'Learner',
        subject: t.title || t.subject || 'Support Request',
        description: t.description || 'Learner inquiry',
        priority: (t.priority || '').toUpperCase().includes('HIGH') ? 'HIGH' : (t.priority || '').toUpperCase().includes('MEDIUM') ? 'MEDIUM' : 'LOW',
        status: t.status || 'OPEN',
        createdAt: t.createdAt || Date.now(),
        reply: t.reply,
        notes: t.notes,
        team: t.escalationDest || 'Support Team',
      }))
    );
  } catch (error: any) {
    console.error('Error fetching support tickets:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
