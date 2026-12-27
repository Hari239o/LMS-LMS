import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Document } from 'mongodb';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const courseFilter = searchParams.get('course');
    const statusParam = searchParams.get('status');

    const db = await getDb();

    // Query primary support tickets and mentor student issues
    const query: Record<string, unknown> = {};
    if (courseFilter && courseFilter !== 'All' && courseFilter !== 'all') {
      query.courseName = courseFilter;
    }

    const tickets = await db
      .collection('support_tickets')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray()
      .catch(() => []);

    // Also check student_issues in case any legacy tickets were written there
    const legacyIssues = await db
      .collection('student_issues')
      .find({})
      .sort({ createdAt: -1 })
      .toArray()
      .catch(() => []);

    const existingIds = new Set(tickets.map((t: Document) => String(t._id || t.id)));
    const merged = [...tickets];
    for (const leg of legacyIssues) {
      const legId = String(leg._id || leg.id);
      if (!existingIds.has(legId)) {
        merged.push(leg);
      }
    }

    // Sort by createdAt desc
    merged.sort((a: Document, b: Document) => {
      const timeA = Number(a.updatedAt || a.createdAt || 0);
      const timeB = Number(b.updatedAt || b.createdAt || 0);
      return timeB - timeA;
    });

    const formattedIssues = merged.map((t: Document) => {
      const rawStatus = String(t.status || 'Open').toLowerCase();
      let normalizedStatus: 'Open' | 'Waiting' | 'Escalated' | 'Resolved' = 'Open';
      if (rawStatus.includes('resolve') || rawStatus.includes('solve')) {
        normalizedStatus = 'Resolved';
      } else if (rawStatus.includes('wait')) {
        normalizedStatus = 'Waiting';
      } else if (rawStatus.includes('escalat')) {
        normalizedStatus = 'Escalated';
      }

      const rawPriority = String(t.priority || 'MEDIUM').toUpperCase();
      const priorityLabel = rawPriority.includes('HIGH') ? 'High priority' : 'Normal priority';

      const reportedTimeStr = t.createdAt
        ? new Date(t.createdAt).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
        : 'Recently';

      return {
        id: String(t._id || t.id),
        ticketId: t.ticketId || `ISS-${String(t._id).slice(-4).toUpperCase()}`,
        title: t.subject || t.title || 'Student Inquiry',
        student: t.studentName || t.student || 'Student',
        studentId: t.studentId || '',
        studentEmail: t.studentEmail || '',
        course: t.courseName || t.course || 'General',
        priority: priorityLabel,
        status: normalizedStatus,
        type: t.category || t.type || 'Academic question',
        reportedTime: reportedTimeStr,
        createdAt: Number(t.createdAt || Date.now()),
        updatedAt: Number(t.updatedAt || t.createdAt || Date.now()),
        description: t.description || '',
        attachment: t.attachment || null,
        reply: t.reply || '',
        replies: Array.isArray(t.replies) ? t.replies : [],
        category: t.category || 'Academic · Curriculum question',
        escalationDest: t.escalationDest || 'Mentor response only',
        notes: t.notes || '',
        resolvedAt: t.resolvedAt || null,
      };
    });

    return NextResponse.json(formattedIssues);
  } catch (error: unknown) {
    console.error('Error fetching student issues:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
