import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { ObjectId, Document, Filter, UpdateFilter } from 'mongodb';

export const dynamic = 'force-dynamic';

function buildTicketLookup(id: string): Filter<Document> {
  const orList: Filter<Document>[] = [{ id }, { ticketId: id }];
  if (ObjectId.isValid(id) && id.length === 24) {
    orList.unshift({ _id: new ObjectId(id) });
  }
  return { $or: orList };
}

function isTicketOwner(
  ticket: Document,
  user: NonNullable<Awaited<ReturnType<typeof authenticateRequest>>['user']>
): boolean {
  if (user.role === 'ROLE_ADMIN' || user.role === 'ADMIN') return true;
  const userEmail = (user.email || '').toLowerCase().trim();
  const ticketEmail = String(ticket.studentEmail || ticket.email || '').toLowerCase().trim();
  if (userEmail && ticketEmail && userEmail === ticketEmail) return true;

  const userIds = new Set(
    [
      user.id,
      user._id ? String(user._id) : '',
      (user as { studentIdNumber?: string }).studentIdNumber,
    ]
      .map((v) => (v || '').trim())
      .filter(Boolean)
  );
  const ticketStudentId = String(ticket.studentId || '').trim();
  return Boolean(ticketStudentId && userIds.has(ticketStudentId));
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_STUDENT', 'STUDENT', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json(
        { error: authResult.error || 'Unauthorized' },
        { status: authResult.status || 401 }
      );
    }
    const user = authResult.user;

    const body = await req.json();
    const replyText = String(body.reply || body.message || '').trim();
    if (!replyText) {
      return NextResponse.json({ error: 'Reply text is required' }, { status: 400 });
    }

    const db = await getDb();
    const filter = buildTicketLookup(id);

    const existing =
      (await db.collection('support_tickets').findOne(filter)) ||
      (await db.collection('student_issues').findOne(filter));

    if (!existing) {
      return NextResponse.json({ error: 'Support ticket not found' }, { status: 404 });
    }

    if (!isTicketOwner(existing, user)) {
      return NextResponse.json({ error: 'Forbidden: You do not own this ticket' }, { status: 403 });
    }

    const now = Date.now();
    const replyMsg = {
      id: `reply-${now}`,
      sender: 'student',
      senderName: user.name || 'Student',
      text: replyText,
      createdAt: now,
    };

    const crossFilter = existing.ticketId
      ? { $or: [filter, { ticketId: existing.ticketId }] }
      : filter;

    const updateDoc = {
      $set: {
        status: 'Open',
        updatedAt: now,
      },
      $unset: {
        resolvedAt: '',
      },
      $push: {
        replies: replyMsg,
      },
    } as unknown as UpdateFilter<Document>;

    await Promise.all([
      db.collection('support_tickets').updateMany(crossFilter, updateDoc).catch(() => {}),
      db.collection('student_issues').updateMany(crossFilter, updateDoc).catch(() => {}),
      db.collection('mentor_student_issues').updateMany(crossFilter, updateDoc).catch(() => {}),
    ]);

    return NextResponse.json({
      success: true,
      message: 'Follow-up reply sent',
      reply: replyMsg,
      status: 'Open',
      updatedAt: now,
    });
  } catch (error: unknown) {
    console.error('Error in student ticket reply:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
