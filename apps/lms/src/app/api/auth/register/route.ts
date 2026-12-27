import { NextResponse } from 'next/server';
import { getCollection, getDb } from '@/lib/server/db';
import { hashPassword, verifyPassword } from '@/lib/server/password';
import { generateToken, authenticateRequest } from '@/lib/server/auth';
import { generateUniqueStudentId } from '@/lib/server/id-generator';
import { User, SystemSettings } from '@/lib/server/types';

export async function POST(req: Request) {
  try {
    const settingsCol = await getCollection<SystemSettings>('system_settings');
    const platformSettings = await settingsCol.findOne({});
    if (platformSettings && platformSettings.studentSelfRegistration === false) {
      return NextResponse.json(
        { error: 'Student open self-registration is currently disabled by the administrator. Please contact support.' },
        { status: 403 }
      );
    }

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

    const db = await getDb();
    const studentIdNumber = await generateUniqueStudentId(db);

    const newUser: User = {
      name: name.trim(),
      email: cleanEmail,
      passwordHash: hashedPassword,
      role: 'STUDENT',
      status: 'Active',
      cohort: '2026-A',
      studentIdNumber,
      studentId: studentIdNumber,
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

    const response = NextResponse.json({
      token,
      id,
      name: newUser.name,
      email: cleanEmail,
      role: 'STUDENT',
      studentIdNumber,
      studentId: studentIdNumber,
    });

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 24 * 60 * 60,
    });

    return response;
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error';
    console.error('Registration error:', error);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
