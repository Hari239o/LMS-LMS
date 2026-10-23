import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { verifyPassword, hashPassword } from '@/lib/server/password';
import { User } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export async function PUT(req: Request) {
  return handlePasswordChange(req);
}

export async function POST(req: Request) {
  return handlePasswordChange(req);
}

async function handlePasswordChange(req: Request) {
  try {
    const authResult = await authenticateRequest(req);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json(
        { error: authResult.error || 'Unauthorized' },
        { status: authResult.status || 401 }
      );
    }

    const body = await req.json();
    const currentPassword = body.currentPassword || body.oldPassword;
    const newPassword = body.newPassword;

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: 'Error: Missing fields' }, { status: 400 });
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: 'Error: New password must be at least 6 characters' },
        { status: 400 }
      );
    }

    const usersCol = await getCollection<User>('users');
    const user = authResult.user;

    if (user.passwordHash) {
      const isMatch = await verifyPassword(currentPassword, user.passwordHash);
      if (!isMatch) {
        return NextResponse.json({ error: 'Error: Incorrect current password' }, { status: 400 });
      }
    }

    const newHash = await hashPassword(newPassword);
    const filter = user._id ? { _id: user._id } : { email: user.email };
    await usersCol.updateOne(filter, {
      $set: { passwordHash: newHash, updatedAt: Date.now() },
    });

    return NextResponse.json({ message: 'Password updated successfully' });
  } catch (error: any) {
    console.error('Password change error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
