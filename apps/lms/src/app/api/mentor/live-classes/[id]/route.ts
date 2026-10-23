import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { LiveClass } from '@/lib/server/types';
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
    const classesCol = await getCollection<LiveClass>('live_classes');
    let filter: any = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { id };
    }

    await classesCol.updateOne(filter, { $set: body });
    const updated = await classesCol.findOne(filter);

    return NextResponse.json({
      ...updated,
      id: updated?.id || updated?._id?.toString(),
    });
  } catch (error: any) {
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

    const classesCol = await getCollection<LiveClass>('live_classes');
    let filter: any = {};
    try {
      filter = { _id: new ObjectId(id) };
    } catch {
      filter = { id };
    }

    await classesCol.deleteOne(filter);
    return NextResponse.json({ success: true, message: 'Class cancelled' });
  } catch (error: any) {
    console.error('Error deleting live class:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
