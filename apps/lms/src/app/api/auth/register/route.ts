import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getCollection, getDb } from '@/lib/server/db';
import { hashPassword } from '@/lib/server/password';
import { generateToken } from '@/lib/server/auth';
import { generateUniqueStudentId } from '@/lib/server/id-generator';
import { BoundDeviceInfo, User, SystemSettings } from '@/lib/server/types';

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
    const rawPhone =
      typeof body.mobile === 'string' && body.mobile.trim()
        ? body.mobile.trim()
        : typeof body.phone === 'string' && body.phone.trim()
          ? body.phone.trim()
          : typeof body.mobileNumber === 'string' && body.mobileNumber.trim()
            ? body.mobileNumber.trim()
            : '';
    const cleanPhone = rawPhone.slice(0, 32);
    const phoneDigits = cleanPhone.replace(/\D/g, '');

    if (!name || !String(name).trim() || !email || !password) {
      return NextResponse.json(
        { error: 'Error: All fields including full name, email, mobile number, and password are required' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return NextResponse.json(
        { error: 'Error: Please enter a valid email address' },
        { status: 400 }
      );
    }

    if (!cleanPhone || phoneDigits.length < 10 || phoneDigits.length > 15) {
      return NextResponse.json(
        { error: 'Error: A valid mobile number (10 to 15 digits) is required' },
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

    const ua = req.headers.get('user-agent') || '';
    const isMobileUa = /android|iphone|ipad|ipod|mobile|tablet|blackberry|iemobile|opera mini/i.test(ua);
    const deviceType: 'DESKTOP' | 'MOBILE' = ua
      ? (isMobileUa ? 'MOBILE' : 'DESKTOP')
      : body.deviceType === 'MOBILE'
        ? 'MOBILE'
        : 'DESKTOP';
    const slotKey: 'desktop' | 'mobile' = deviceType === 'MOBILE' ? 'mobile' : 'desktop';
    const deviceId =
      typeof body.deviceId === 'string' && body.deviceId.trim()
        ? body.deviceId.trim()
        : crypto.randomUUID();
    const deviceName =
      typeof body.deviceName === 'string' && body.deviceName.trim()
        ? body.deviceName.trim().slice(0, 64)
        : deviceType === 'MOBILE'
          ? 'Mobile Browser'
          : 'Desktop Browser';

    const boundInfo: BoundDeviceInfo = {
      deviceId,
      deviceType,
      deviceName,
      userAgent: ua.slice(0, 200),
      boundAt: now,
      lastSeenAt: now,
    };

    const newUser: User = {
      name: name.trim(),
      email: cleanEmail,
      passwordHash: hashedPassword,
      role: 'STUDENT',
      phone: cleanPhone,
      mobile: cleanPhone,
      status: 'Active',
      isRevoked: false,
      sessionVersion: 0,
      boundDevices: {
        [slotKey]: boundInfo,
      },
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
      sv: 0,
      did: deviceId,
      dtype: deviceType,
    });

    const response = NextResponse.json({
      token,
      id,
      name: newUser.name,
      email: cleanEmail,
      phone: cleanPhone,
      mobile: cleanPhone,
      role: 'STUDENT',
      studentIdNumber,
      studentId: studentIdNumber,
    });

    response.cookies.set('token', token, {
      httpOnly: false,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    response.cookies.set('gx_did', deviceId, {
      httpOnly: false,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 10 * 365 * 24 * 60 * 60,
    });

    return response;
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error';
    console.error('Registration error:', error);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
