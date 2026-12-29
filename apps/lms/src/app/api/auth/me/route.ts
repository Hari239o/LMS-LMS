import { NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';
import { getCollection } from '@/lib/server/db';
import { User } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json(
        { error: authResult.error || 'Unauthorized' },
        { status: authResult.status || 401 }
      );
    }

    const user = { ...authResult.user };
    delete user.passwordHash;

    return NextResponse.json(user);
  } catch (error: any) {
    console.error('Error fetching current user:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const authResult = await authenticateRequest(req);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json(
        { error: authResult.error || 'Unauthorized' },
        { status: authResult.status || 401 }
      );
    }

    const body = await req.json();
    const { name, phone, avatarUrl } = body;

    const usersCol = await getCollection<User>('users');
    const user = authResult.user;
    const filter = user._id ? { _id: user._id } : { email: user.email };

    const updateFields: Record<string, unknown> = { updatedAt: Date.now() };
    if (typeof name === 'string' && name.trim()) updateFields.name = name.trim();
    if (typeof phone === 'string') {
      updateFields.phone = phone.trim();
      updateFields.mobile = phone.trim();
    }
    if (typeof avatarUrl === 'string') updateFields.avatarUrl = avatarUrl.trim();

    await usersCol.updateOne(filter, { $set: updateFields });
    const updatedUser = await usersCol.findOne(filter);
    if (updatedUser) {
      delete updatedUser.passwordHash;
    }

    return NextResponse.json(updatedUser || { success: true });
  } catch (error: any) {
    console.error('Error updating current user profile:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

