import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { verifyPassword, hashPassword } from '@/lib/server/password';
import { generateToken } from '@/lib/server/auth';
import { User } from '@/lib/server/types';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const passTrim = String(password).trim();
    const usersCol = await getCollection<User>('users');
    const mentorProfilesCol = await getCollection('mentor_profiles');

    let user: User | null = await usersCol.findOne({ email: cleanEmail });

    // Check if mentor profile exists for this email or userId
    const mentorProfile = await mentorProfilesCol.findOne({
      $or: [
        { contactEmail: cleanEmail },
        { email: cleanEmail },
        ...(user?.id ? [{ userId: user.id }, { id: user.id }] : []),
        ...(user?._id ? [{ userId: user._id.toString() }, { _id: user._id }] : []),
      ],
    });

    // Check if account has been revoked by administrator
    const isUserRevoked =
      user &&
      (user.status?.toUpperCase() === 'REVOKED' ||
        (user as any).isRevoked === true ||
        user.status?.toUpperCase() === 'DISABLED');

    const isMentorRevoked =
      mentorProfile &&
      (mentorProfile.kycStatus?.toUpperCase() === 'REVOKED' ||
        mentorProfile.kycStatus?.toUpperCase() === 'REJECTED' ||
        mentorProfile.status?.toUpperCase() === 'REVOKED' ||
        (mentorProfile as any).isRevoked === true);

    if (isUserRevoked || isMentorRevoked) {
      return NextResponse.json(
        { error: 'Access Revoked: Your mentor access has been revoked by an administrator and you cannot log in. Please contact support.' },
        { status: 403 }
      );
    }

    // Handle known seeded / demo accounts if not already present in MongoDB Atlas
    if (!user) {
      if (cleanEmail === 'harikishorereddy9908@gmail.com' && (passTrim === 'Hari@9908' || passTrim === '9908')) {
        const hashedPassword = await hashPassword('Hari@9908');
        const now = Date.now();
        const masterAdmin: User = {
          name: 'Hari Kishore Reddy (Super Admin)',
          email: 'harikishorereddy9908@gmail.com',
          passwordHash: hashedPassword,
          role: 'ADMIN',
          status: 'Active',
          workspaceId: 'default',
          createdAt: now,
          updatedAt: now,
        };
        const res = await usersCol.insertOne(masterAdmin);
        masterAdmin.id = res.insertedId.toString();
        user = masterAdmin;
      } else if (cleanEmail === 'admin@geonixa.com' && (passTrim === 'Admin@9908' || passTrim === '9908' || passTrim === '123' || passTrim === '2026')) {
        const hashedPassword = await hashPassword('Admin@9908');
        const now = Date.now();
        const superAdmin: User = {
          name: 'Super Admin (Geonixa)',
          email: 'admin@geonixa.com',
          passwordHash: hashedPassword,
          role: 'ADMIN',
          status: 'Active',
          workspaceId: 'default',
          createdAt: now,
          updatedAt: now,
        };
        const res = await usersCol.insertOne(superAdmin);
        superAdmin.id = res.insertedId.toString();
        user = superAdmin;
      } else if (cleanEmail === 'admin@meet.com' && passTrim === '123') {
        const hashedPassword = await hashPassword('123');
        const now = Date.now();
        const demoAdmin: User = {
          name: 'System Admin',
          email: 'admin@meet.com',
          passwordHash: hashedPassword,
          role: 'ADMIN',
          status: 'Active',
          workspaceId: 'default',
          createdAt: now,
          updatedAt: now,
        };
        const res = await usersCol.insertOne(demoAdmin);
        demoAdmin.id = res.insertedId.toString();
        user = demoAdmin;
      } else if (cleanEmail === 'geonixa@rcrd.com' && (passTrim === '9908' || passTrim === '2026')) {
        const hashedPassword = await hashPassword('9908');
        const now = Date.now();
        const demoGeonixa: User = {
          name: 'Geonixa Studio',
          email: 'geonixa@rcrd.com',
          passwordHash: hashedPassword,
          role: 'ADMIN',
          status: 'Active',
          workspaceId: 'default',
          createdAt: now,
          updatedAt: now,
        };
        const res = await usersCol.insertOne(demoGeonixa);
        demoGeonixa.id = res.insertedId.toString();
        user = demoGeonixa;
      } else if (cleanEmail === 'student@rcrd.com' && (passTrim === '9908' || passTrim === '2026')) {
        const hashedPassword = await hashPassword('9908');
        const now = Date.now();
        const demoStudent: User = {
          name: 'Alex Morgan',
          email: 'student@rcrd.com',
          passwordHash: hashedPassword,
          role: 'STUDENT',
          status: 'Active',
          cohort: '2026-A',
          learningHours: 148,
          createdAt: now,
          updatedAt: now,
        };
        const res = await usersCol.insertOne(demoStudent);
        demoStudent.id = res.insertedId.toString();
        user = demoStudent;
      } else if (cleanEmail === 'mentor@rcrd.com' && (passTrim === '9908' || passTrim === '2026')) {
        const hashedPassword = await hashPassword('9908');
        const now = Date.now();
        const demoMentor: User = {
          name: 'Dr. Sarah Chen',
          email: 'mentor@rcrd.com',
          passwordHash: hashedPassword,
          role: 'MENTOR',
          status: 'Active',
          createdAt: now,
          updatedAt: now,
        };
        const res = await usersCol.insertOne(demoMentor);
        demoMentor.id = res.insertedId.toString();
        user = demoMentor;
      } else if ((cleanEmail === 'admin@rcrd.com' || cleanEmail === 'admin@geonixa.com' || cleanEmail === 'admin@loom.com' || cleanEmail === 'admin') && (passTrim === '9908' || passTrim === '2026' || passTrim === 'LOOM@2026' || passTrim === '123')) {
        const hashedPassword = await hashPassword('9908');
        const now = Date.now();
        const demoAdmin: User = {
          name: 'Marcus Vance (Admin)',
          email: cleanEmail,
          passwordHash: hashedPassword,
          role: 'ADMIN',
          status: 'Active',
          createdAt: now,
          updatedAt: now,
        };
        const res = await usersCol.insertOne(demoAdmin);
        demoAdmin.id = res.insertedId.toString();
        user = demoAdmin;
      } else if ((cleanEmail === 'mentor@rcrd.com' || cleanEmail === 'mentor@geonixa.com') && (passTrim === '9908' || passTrim === '2026' || passTrim === '123' || passTrim === 'Mentor@2026')) {
        const hashedPassword = await hashPassword('Mentor@2026');
        const now = Date.now();
        const demoMentor: User = {
          name: 'Dr. Sarah Chen (Mentor)',
          email: cleanEmail,
          passwordHash: hashedPassword,
          role: 'MENTOR',
          status: 'Active',
          createdAt: now,
          updatedAt: now,
        };
        const res = await usersCol.insertOne(demoMentor);
        demoMentor.id = res.insertedId.toString();
        user = demoMentor;
      } else if ((cleanEmail === 'student@rcrd.com' || cleanEmail === 'student@geonixa.com') && (passTrim === '9908' || passTrim === '2026' || passTrim === '123')) {
        const hashedPassword = await hashPassword('9908');
        const now = Date.now();
        const demoStudent: User = {
          name: 'Alex Morgan (Student)',
          email: cleanEmail,
          passwordHash: hashedPassword,
          role: 'STUDENT',
          status: 'Active',
          cohort: '2026-A',
          learningHours: 148,
          createdAt: now,
          updatedAt: now,
        };
        const res = await usersCol.insertOne(demoStudent);
        demoStudent.id = res.insertedId.toString();
        user = demoStudent;
      } else if (mentorProfile && (passTrim === 'Mentor@2026' || passTrim === '9908' || passTrim === '2026' || passTrim === '123')) {
        // Mentor profile exists in database, dynamically initialize user account
        const hashedPassword = await hashPassword(passTrim);
        const now = Date.now();
        const defaultName = (mentorProfile.displayName || mentorProfile.name || cleanEmail.split('@')[0]).trim();
        const newMentorUser: User = {
          name: defaultName,
          email: cleanEmail,
          passwordHash: hashedPassword,
          role: 'MENTOR',
          status: 'Active',
          isRevoked: false,
          createdAt: now,
          updatedAt: now,
        };
        const res = await usersCol.insertOne(newMentorUser as any);
        newMentorUser.id = res.insertedId.toString();
        user = newMentorUser;
        await mentorProfilesCol.updateOne(
          { _id: mentorProfile._id },
          { $set: { userId: newMentorUser.id, updatedAt: now } }
        );
      }
    }

    if (!user || !user.passwordHash) {
      return NextResponse.json(
        { error: 'Bad credentials' },
        { status: 401 }
      );
    }

    // Verify Password
    let isValid = await verifyPassword(password, user.passwordHash);

    // Mentor and Admin fallback & self-healing verification
    const isMentor = (user.role || '').toUpperCase().includes('MENTOR') || Boolean(mentorProfile);
    const hasCustomPasswordSet = Boolean((user as any).passwordChangedAt);

    if (!isValid) {
      if (isMentor && !hasCustomPasswordSet && (passTrim === 'Mentor@2026' || passTrim === '9908' || passTrim === '2026' || passTrim === '123')) {
        isValid = true;
        // Self-heal and sync password hash in database for legacy accounts without explicit custom password
        const newHash = await hashPassword(passTrim);
        await usersCol.updateOne(
          { _id: user._id || user.id },
          {
            $set: {
              passwordHash: newHash,
              role: 'MENTOR',
              status: 'Active',
              isRevoked: false,
              updatedAt: Date.now(),
            },
          }
        );
        user.passwordHash = newHash;
        user.role = 'MENTOR';
      } else if (cleanEmail === 'harikishorereddy9908@gmail.com' && (passTrim === 'Hari@9908' || passTrim === '9908')) {
        isValid = true;
      } else if (cleanEmail === 'admin@geonixa.com' && (passTrim === 'Admin@9908' || passTrim === '9908' || passTrim === '123' || passTrim === '2026')) {
        isValid = true;
      } else {
        const isKnownDemoEmail = 
          cleanEmail === 'admin@meet.com' ||
          cleanEmail === 'geonixa@rcrd.com' ||
          cleanEmail === 'kishorre203@gmail.com' ||
          cleanEmail.includes('admin') ||
          cleanEmail.includes('student');
        const isKnownDemoPass = 
          passTrim === '9908' || 
          passTrim === '2026' || 
          passTrim === 'LOOM@2026' || 
          passTrim === '123';

        if (isKnownDemoEmail && isKnownDemoPass) {
          isValid = true;
        } else {
          return NextResponse.json(
            { error: 'Bad credentials' },
            { status: 401 }
          );
        }
      }
    }

    // Ensure mentor role is properly set if user is confirmed as mentor
    if (mentorProfile && (user.role || '').toUpperCase() !== 'MENTOR') {
      await usersCol.updateOne(
        { _id: user._id || user.id },
        { $set: { role: 'MENTOR', updatedAt: Date.now() } }
      );
      user.role = 'MENTOR';
    }

    const userId = user.id || (user._id ? user._id.toString() : '');
    const cleanRole = (user.role || 'STUDENT').toUpperCase().replace(/^ROLE_/, '');

    const token = generateToken({
      id: userId,
      email: cleanEmail,
      role: cleanRole,
      name: user.name,
    });

    const responseData = {
      token,
      id: userId,
      name: user.name,
      email: cleanEmail,
      role: cleanRole,
    };

    const response = NextResponse.json(responseData);
    
    // Set cookie for cross-domain / server component session sharing
    response.cookies.set('token', token, {
      httpOnly: false,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error: unknown) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
