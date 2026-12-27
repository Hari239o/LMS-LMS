import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { enforceRbacPermission } from '@/lib/server/rbac';
import { ObjectId, Filter, Document, UpdateFilter } from 'mongodb';

export const dynamic = 'force-dynamic';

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

    const rbacDenied = await enforceRbacPermission(authResult.user, 'p7');
    if (rbacDenied) return rbacDenied;

    const user = authResult.user;
    const body = await req.json();
    const { reply, response, notes, status, escalationDest, category } = body;
    const replyMessage = String(reply || response || '').trim();

    const db = await getDb();

    const orList: Filter<Document>[] = [{ id }, { ticketId: id }];
    if (ObjectId.isValid(id) && id.length === 24) {
      orList.unshift({ _id: new ObjectId(id) });
    }
    const filter: Filter<Document> = { $or: orList };

    const existing =
      (await db.collection('support_tickets').findOne(filter).catch(() => null)) ||
      (await db.collection('mentor_student_issues').findOne(filter).catch(() => null)) ||
      (await db.collection('student_issues').findOne(filter).catch(() => null));

    const crossFilter: Filter<Document> = existing?.ticketId
      ? { $or: [filter, { ticketId: existing.ticketId }] }
      : filter;

    const isMarkingResolved =
      status === 'Resolved' ||
      status === 'RESOLVED' ||
      status === 'Solved';

    const normalizedStatus = isMarkingResolved
      ? 'Resolved'
      : status === 'Escalated'
      ? 'Escalated'
      : status === 'Open'
      ? 'Open'
      : 'Waiting';

    const now = Date.now();
    const mentorName = user?.name || 'Course Mentor';
    const mentorReplyObj = replyMessage
      ? {
          id: `msg-${now}`,
          sender: 'mentor',
          senderName: mentorName,
          text: replyMessage,
          createdAt: now,
        }
      : null;

    const updateFields: Record<string, unknown> = {
      updatedAt: now,
      status: normalizedStatus,
    };

    if (replyMessage) {
      updateFields.reply = replyMessage;
    }
    if (notes !== undefined) {
      updateFields.notes = notes;
    }
    if (escalationDest !== undefined) {
      updateFields.escalationDest = escalationDest;
    }
    if (category !== undefined) {
      updateFields.category = category;
    }
    if (isMarkingResolved) {
      updateFields.resolvedAt = now;
    }

    const updateDoc: Record<string, unknown> = {
      $set: updateFields,
    };

    if (mentorReplyObj) {
      updateDoc.$push = {
        replies: mentorReplyObj,
      };
    }

    await Promise.all([
      db.collection('support_tickets').updateMany(crossFilter, updateDoc as unknown as UpdateFilter<Document>).catch(() => {}),
      db.collection('mentor_student_issues').updateMany(crossFilter, updateDoc as unknown as UpdateFilter<Document>).catch(() => {}),
      db.collection('student_issues').updateMany(crossFilter, updateDoc as unknown as UpdateFilter<Document>).catch(() => {}),
    ]);

    if (existing && (existing.studentEmail || existing.studentId)) {
      const targetEmail = String(existing.studentEmail || existing.email || '').toLowerCase().trim();
      const targetId = String(existing.studentId || '').trim();
      await db.collection('notifications').insertOne({
        ...(targetEmail ? { targetUserEmail: targetEmail } : {}),
        ...(targetId ? { targetUserId: targetId } : {}),
        type: isMarkingResolved ? 'SUPPORT_RESOLVED' : 'SUPPORT_REPLY',
        title: isMarkingResolved
          ? `Ticket ${existing.ticketId || ''} resolved by Mentor`
          : `Mentor replied to ${existing.ticketId || 'your ticket'}`,
        message: replyMessage
          ? `${mentorName}: "${replyMessage.slice(0, 120)}${replyMessage.length > 120 ? '...' : ''}"`
          : `Ticket status updated to ${normalizedStatus} by ${mentorName}.`,
        actionUrl: '/student/help',
        createdAt: now,
        read: false,
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      message: isMarkingResolved ? 'Issue marked as resolved' : 'Reply sent to student',
      status: normalizedStatus,
      reply: mentorReplyObj,
    });
  } catch (error: unknown) {
    console.error('Error replying to issue:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
