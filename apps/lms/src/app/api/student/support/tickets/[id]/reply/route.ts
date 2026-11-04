import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { ObjectId } from 'mongodb';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_STUDENT', 'STUDENT', 'ROLE_ADMIN', 'ADMIN']);
    const user = authResult.user;

    const body = await req.json();
    const replyText = body.reply || body.message || '';
    if (!replyText.trim()) {
      return NextResponse.json({ error: 'Reply text is required' }, { status: 400 });
    }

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

    const replyMsg = {
      id: `reply-${Date.now()}`,
      sender: 'student',
      senderName: user?.name || body.studentName || 'Alex Carter',
      text: replyText.trim(),
      createdAt: Date.now(),
    };

    const updateDoc: Record<string, unknown> = {
      $set: {
        updatedAt: Date.now(),
      },
      $push: {
        replies: replyMsg,
      },
    };

    await (db.collection('support_tickets') as unknown as { updateOne: (f: unknown, u: unknown) => Promise<unknown> }).updateOne(filter, updateDoc).catch(() => {});
    await (db.collection('mentor_student_issues') as unknown as { updateOne: (f: unknown, u: unknown) => Promise<unknown> }).updateOne(filter, updateDoc).catch(() => {});

    return NextResponse.json({
      success: true,
      message: 'Reply sent',
      reply: replyMsg,
    });
  } catch (error: unknown) {
    console.error('Error in student ticket reply:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
