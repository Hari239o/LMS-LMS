import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const db = await getDb();

    // 1. Fetch tickets from support_tickets collection
    const supportTickets = await db
      .collection('support_tickets')
      .find({})
      .sort({ createdAt: -1 })
      .toArray()
      .catch(() => []);

    // 2. Also check mentor_student_issues & student_issues for backward compatibility
    const mentorIssues = await db
      .collection('mentor_student_issues')
      .find({})
      .sort({ createdAt: -1 })
      .toArray()
      .catch(() => []);

    const studentIssues = await db
      .collection('student_issues')
      .find({})
      .sort({ createdAt: -1 })
      .toArray()
      .catch(() => []);

    // Combine and deduplicate by ticketId or _id
    const combined = [...supportTickets, ...mentorIssues, ...studentIssues];
    const seenIds = new Set<string>();
    const formattedTickets: any[] = [];

    for (const t of combined) {
      const idStr = String(t.id || t._id || t.ticketId || '');
      const ticketId = t.ticketId || `SUP-${String(t._id || '').slice(-6).toUpperCase()}`;
      
      if (seenIds.has(idStr) || seenIds.has(ticketId)) continue;
      seenIds.add(idStr);
      seenIds.add(ticketId);

      // Clean priority
      const rawPriority = (t.priority || '').toUpperCase();
      const priority = rawPriority.includes('HIGH') ? 'HIGH' : rawPriority.includes('LOW') ? 'LOW' : 'MEDIUM';

      // Clean status
      let status = t.status || 'Open';
      if (status.toUpperCase() === 'RESOLVED') status = 'Resolved';
      else if (status.toUpperCase() === 'IN_PROGRESS' || status.toUpperCase() === 'IN PROGRESS') status = 'In Progress';
      else if (status.toUpperCase() === 'OPEN') status = 'Open';

      // Ensure replies array
      const replies = Array.isArray(t.replies) ? t.replies : [];
      if (replies.length === 0 && (t.description || t.reply)) {
        if (t.description) {
          replies.push({
            id: 'msg-initial',
            sender: 'student',
            senderName: t.studentName || t.student || 'Learner',
            text: t.description,
            createdAt: t.createdAt || Date.now(),
          });
        }
        if (t.reply) {
          replies.push({
            id: 'msg-reply',
            sender: 'admin',
            senderName: 'GEONIXA Support',
            text: t.reply,
            createdAt: t.updatedAt || Date.now(),
          });
        }
      }

      formattedTickets.push({
        id: idStr,
        ticketId,
        studentName: t.studentName || t.student || 'Learner',
        studentEmail: t.studentEmail || t.email || 'student@geonixa.com',
        courseName: t.courseName || t.course || 'General Platform',
        category: t.category || 'General Support',
        subject: t.subject || t.title || 'Support Request',
        description: t.description || 'Learner inquiry',
        priority,
        status,
        createdAt: t.createdAt || Date.now(),
        updatedAt: t.updatedAt || t.createdAt || Date.now(),
        resolvedAt: t.resolvedAt,
        reply: t.reply || (replies.find((r: any) => r.sender === 'admin')?.text || ''),
        replies,
      });
    }

    // Sort newest first
    formattedTickets.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    return NextResponse.json(formattedTickets);
  } catch (error: any) {
    console.error('Error fetching support tickets:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
