import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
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

    const body = await req.json();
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
      ],
    };

    await (db.collection('course_resources') as unknown as { updateOne: (f: unknown, u: unknown) => Promise<unknown> })
      .updateOne(filter, { $set: { ...body, updatedAt: Date.now() } });

    return NextResponse.json({ success: true, message: 'Resource updated' });
  } catch (error: unknown) {
    console.error('Error updating resource:', error);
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
      ],
    };

    await (db.collection('course_resources') as unknown as { deleteOne: (f: unknown) => Promise<unknown> })
      .deleteOne(filter);

    return NextResponse.json({ success: true, message: 'Resource deleted successfully' });
  } catch (error: unknown) {
    console.error('Error deleting resource:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
