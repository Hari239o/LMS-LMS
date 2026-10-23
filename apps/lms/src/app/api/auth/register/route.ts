import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { hashPassword, verifyPassword } from '@/lib/server/password';
import { generateToken, authenticateRequest } from '@/lib/server/auth';
import { User } from '@/lib/server/types';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, password, role } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Error: Missing required registration fields' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Error: Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    // Prevent privilege escalation: public registration cannot create ADMIN or MENTOR
    if (role) {
      const roleUpper = String(role).trim().toUpperCase();
      if (roleUpper.includes('ADMIN') || roleUpper.includes('MENTOR')) {
        return NextResponse.json(
          {
            error:
              'Privilege escalation rejected: Public registration cannot create ' +
              roleUpper +
              ' accounts. Mentor onboarding requires a valid invitation code; Administrator accounts cannot be created publicly.',
          },
          { status: 400 }
        );
      }
    }

    const usersCol = await getCollection<User>('users');
    const existing = await usersCol.findOne({ email: cleanEmail });
    if (existing) {
      return NextResponse.json(
        { error: 'Error: Email is already in use!' },
        { status: 400 }
      );
    }

    const hashedPassword = await hashPassword(password);
    const now = Date.now();

    const newUser: User = {
      name: name.trim(),
      email: cleanEmail,
      passwordHash: hashedPassword,
      role: 'STUDENT',
      status: 'Active',
      cohort: '2026-A',
      learningHours: 0,
      enrolledCourses: [],
      createdAt: now,
      updatedAt: now,
    };

    const insertResult = await usersCol.insertOne(newUser);
    const id = insertResult.insertedId.toString();

    const token = generateToken({
      id,
      email: cleanEmail,
      role: 'STUDENT',
      name: newUser.name,
    });

    return NextResponse.json({
      token,
      id,
      name: newUser.name,
      email: cleanEmail,
      role: 'STUDENT',
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
