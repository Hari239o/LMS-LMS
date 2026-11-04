import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { ObjectId, Filter, Document } from 'mongodb';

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

    const body = await req.json();
    const db = await getDb();

    let filter: Filter<Document> = { id };
    if (ObjectId.isValid(id)) {
      filter = { $or: [{ _id: new ObjectId(id) }, { id }] };
    }

    await Promise.all([
      db.collection('live_classes').updateOne(filter, { $set: { ...body, updatedAt: Date.now() } }),
      db.collection('mentor_live_classes').updateOne(filter, { $set: { ...body, updatedAt: Date.now() } }),
    ]);

    const updated = await db.collection('live_classes').findOne(filter) || await db.collection('mentor_live_classes').findOne(filter);

    return NextResponse.json({
      ...updated,
      id: updated?.id || updated?._id?.toString(),
    });
  } catch (error: unknown) {
    console.error('Error updating live class:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const db = await getDb();

    let filter: Filter<Document> = { id };
    if (ObjectId.isValid(id)) {
      filter = { $or: [{ _id: new ObjectId(id) }, { id }] };
    }

    await Promise.all([
      db.collection('live_classes').deleteOne(filter),
      db.collection('mentor_live_classes').deleteOne(filter),
    ]);

    return NextResponse.json({ success: true, message: 'Class cancelled and removed' });
  } catch (error: unknown) {
    console.error('Error deleting live class:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
