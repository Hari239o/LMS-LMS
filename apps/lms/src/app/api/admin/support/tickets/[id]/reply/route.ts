import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { ObjectId, Filter, Document, UpdateFilter } from 'mongodb';

export const dynamic = 'force-dynamic';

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
    const replyText = String(body.reply || body.message || '').trim();
    if (!replyText) {
      return NextResponse.json({ error: 'Reply text is required' }, { status: 400 });
    }

    const db = await getDb();
    const adminName = authResult.user.name || 'GEONIXA Support Admin';
    const now = Date.now();

    const replyMsg = {
      id: `reply-${now}`,
      sender: 'admin',
      senderName: adminName,
      text: replyText,
      createdAt: now,
    };

    const orList: Filter<Document>[] = [{ id }, { ticketId: id }];
    if (ObjectId.isValid(id) && id.length === 24) {
      orList.unshift({ _id: new ObjectId(id) });
    }
    const filter: Filter<Document> = { $or: orList };

    const existing =
      (await db.collection('support_tickets').findOne(filter).catch(() => null)) ||
      (await db.collection('student_issues').findOne(filter).catch(() => null)) ||
      (await db.collection('mentor_student_issues').findOne(filter).catch(() => null));

    const crossFilter: Filter<Document> = existing?.ticketId
      ? { $or: [filter, { ticketId: existing.ticketId }] }
      : filter;

    const updateDoc = {
      $set: {
        reply: replyText,
        response: replyText,
        status: 'In Progress',
        updatedAt: now,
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

    if (existing && (existing.studentEmail || existing.studentId)) {
      const targetEmail = String(existing.studentEmail || existing.email || '').toLowerCase().trim();
      const targetId = String(existing.studentId || '').trim();
      await db.collection('notifications').insertOne({
        ...(targetEmail ? { targetUserEmail: targetEmail } : {}),
        ...(targetId ? { targetUserId: targetId } : {}),
        type: 'SUPPORT_REPLY',
        title: `Support reply on ${existing.ticketId || 'your ticket'}`,
        message: `${adminName}: "${replyText.slice(0, 120)}${replyText.length > 120 ? '...' : ''}"`,
        actionUrl: '/student/help',
        createdAt: now,
        read: false,
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      message: 'Reply sent successfully',
      reply: replyMsg,
    });
  } catch (error: unknown) {
    console.error('Error replying to support ticket:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
