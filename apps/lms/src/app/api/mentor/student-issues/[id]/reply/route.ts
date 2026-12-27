import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { enforceRbacPermission } from '@/lib/server/rbac';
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

    const rbacDenied = await enforceRbacPermission(authResult.user, 'p7');
    if (rbacDenied) return rbacDenied;

    const user = authResult.user;
    const body = await req.json();
    const { reply, response, notes, status, escalationDest, category } = body;
    const replyMessage = (reply || response || '').trim();

    const db = await getDb();

    let objId: ObjectId | null = null;
    try {
      if (ObjectId.isValid(id) && id.length === 24) {
        objId = new ObjectId(id);
      }
    } catch {
      // not an ObjectId
    }

    const filter: Record<string, unknown> = {
      $or: [
        ...(objId ? [{ _id: objId }] : []),
        { id: id },
        { ticketId: id },
      ],
    };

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

    const mentorReplyObj = replyMessage
      ? {
          id: `msg-${Date.now()}`,
          sender: 'mentor',
          senderName: user?.name || 'Course Mentor',
          text: replyMessage,
          createdAt: Date.now(),
        }
      : null;

    const updateFields: Record<string, unknown> = {
      updatedAt: Date.now(),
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
      updateFields.resolvedAt = Date.now();
    }

    const updateDoc: Record<string, unknown> = {
      $set: updateFields,
    };

    if (mentorReplyObj) {
      updateDoc.$push = {
        replies: mentorReplyObj,
      };
    }

    await (db.collection('support_tickets') as unknown as { updateOne: (f: unknown, u: unknown) => Promise<unknown> })
      .updateOne(filter, updateDoc)
      .catch(() => {});

    await (db.collection('mentor_student_issues') as unknown as { updateOne: (f: unknown, u: unknown) => Promise<unknown> })
      .updateOne(filter, updateDoc)
      .catch(() => {});

    await (db.collection('student_issues') as unknown as { updateOne: (f: unknown, u: unknown) => Promise<unknown> })
      .updateOne(filter, updateDoc)
      .catch(() => {});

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
