import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { hashPassword } from '@/lib/server/password';
import { User } from '@/lib/server/types';

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email, and password are required' }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const usersCol = await getCollection<User>('users');

    const existing = await usersCol.findOne({ email: cleanEmail });
    if (existing) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
    }

    const hashedPassword = await hashPassword(password);
    const now = Date.now();

    const newAdmin: User = {
      name: name.trim(),
      email: cleanEmail,
      passwordHash: hashedPassword,
      role: 'ADMIN',
      status: 'Active',
      createdAt: now,
      updatedAt: now,
    };

    const res = await usersCol.insertOne(newAdmin);
    return NextResponse.json({
      success: true,
      id: res.insertedId.toString(),
      name: newAdmin.name,
      email: cleanEmail,
      role: 'ADMIN',
    });
  } catch (error: any) {
    console.error('Error provisioning admin:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
