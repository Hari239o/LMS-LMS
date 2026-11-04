import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { ObjectId, Filter, Document, UpdateFilter } from 'mongodb';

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
    const replyText = body.reply || body.message || '';
    if (!replyText.trim()) {
      return NextResponse.json({ error: 'Reply text is required' }, { status: 400 });
    }

    const db = await getDb();

    // Create message entry
    const replyMsg = {
      id: `reply-${Date.now()}`,
      sender: 'admin',
      senderName: 'Alexander Mercer (Super Admin)',
      text: replyText.trim(),
      createdAt: Date.now(),
    };

    let objId: ObjectId | null = null;
    try {
      if (ObjectId.isValid(id) && id.length === 24) {
        objId = new ObjectId(id);
      }
    } catch {
      // not an ObjectId
    }

    const filter: Filter<Document> = {
      $or: [
        ...(objId ? [{ _id: objId }] : []),
        { id: id },
        { ticketId: id },
      ],
    };

    const updateDoc = {
      $set: {
        reply: replyText.trim(),
        response: replyText.trim(),
        status: 'In Progress',
        updatedAt: Date.now(),
      },
      $push: {
        replies: replyMsg,
      },
    } as unknown as UpdateFilter<Document>;

    // Update support_tickets
    await db.collection('support_tickets').updateOne(filter, updateDoc).catch(() => {});
    // Update student_issues
    await db.collection('student_issues').updateOne(filter, updateDoc).catch(() => {});
    // Update mentor_student_issues
    await db.collection('mentor_student_issues').updateOne(filter, updateDoc).catch(() => {});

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
