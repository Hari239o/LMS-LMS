import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { enforceRbacPermission } from '@/lib/server/rbac';
import { ObjectId, Filter, UpdateFilter, Document } from 'mongodb';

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

    const rbacDenied = await enforceRbacPermission(authResult.user, 'p7');
    if (rbacDenied) return rbacDenied;

    const db = await getDb();
    const adminName = authResult.user.name || 'GEONIXA Support Admin';
    const now = Date.now();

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

    const resMsg = {
      id: `resolve-${now}`,
      sender: 'admin',
      senderName: adminName,
      text: 'Ticket has been officially resolved by administrator.',
      createdAt: now,
    };

    const updateDoc = {
      $set: {
        status: 'Resolved',
        resolvedAt: now,
        updatedAt: now,
      },
      $push: {
        replies: resMsg,
      },
    };

    await Promise.all([
      db.collection('support_tickets').updateMany(crossFilter, updateDoc as unknown as UpdateFilter<Document>).catch(() => {}),
      db.collection('student_issues').updateMany(crossFilter, updateDoc as unknown as UpdateFilter<Document>).catch(() => {}),
      db.collection('mentor_student_issues').updateMany(crossFilter, updateDoc as unknown as UpdateFilter<Document>).catch(() => {}),
    ]);

    if (existing && (existing.studentEmail || existing.studentId)) {
      const targetEmail = String(existing.studentEmail || existing.email || '').toLowerCase().trim();
      const targetId = String(existing.studentId || '').trim();
      await db.collection('notifications').insertOne({
        ...(targetEmail ? { targetUserEmail: targetEmail } : {}),
        ...(targetId ? { targetUserId: targetId } : {}),
        type: 'SUPPORT_RESOLVED',
        title: `Ticket ${existing.ticketId || ''} marked as Resolved`,
        message: `"${existing.subject || existing.title || 'Support Inquiry'}" was resolved by ${adminName}.`,
        actionUrl: '/student/help',
        createdAt: now,
        read: false,
      }).catch(() => {});
    }

    return NextResponse.json({ success: true, message: 'Ticket resolved successfully', reply: resMsg });
  } catch (error: unknown) {
    console.error('Error resolving support ticket:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
