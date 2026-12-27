import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { enforceRbacPermission } from '@/lib/server/rbac';
import { ObjectId, Filter, UpdateFilter, Document } from 'mongodb';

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

    const rbacDenied = await enforceRbacPermission(authResult.user, 'p7');
    if (rbacDenied) return rbacDenied;

    const db = await getDb();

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

    const resMsg = {
      id: `resolve-${Date.now()}`,
      sender: 'admin',
      senderName: 'Alexander Mercer (Super Admin)',
      text: 'Ticket has been officially resolved by administrator.',
      createdAt: Date.now(),
    };

    const updateDoc = {
      $set: {
        status: 'Resolved',
        resolvedAt: Date.now(),
        updatedAt: Date.now(),
      },
      $push: {
        replies: resMsg,
      },
    };

    await db.collection('support_tickets').updateOne(filter, updateDoc as unknown as UpdateFilter<Document>).catch(() => {});
    await db.collection('student_issues').updateOne(filter, updateDoc as unknown as UpdateFilter<Document>).catch(() => {});
    await db.collection('mentor_student_issues').updateOne(filter, updateDoc as unknown as UpdateFilter<Document>).catch(() => {});

    return NextResponse.json({ success: true, message: 'Ticket resolved successfully' });
  } catch (error: unknown) {
    console.error('Error resolving support ticket:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
