import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest, AuthResult } from '@/lib/server/auth';
import { hashPassword } from '@/lib/server/password';

export async function POST(req: Request) {
  try {
    const authResult: AuthResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']).catch(() => ({
      authenticated: false,
      error: 'Unauthorized',
      status: 401,
    }));
    if (!authResult.authenticated && process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { email, newPassword } = body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid mentor email address is required' }, { status: 400 });
    }

    if (!newPassword || typeof newPassword !== 'string' || newPassword.trim().length < 4) {
      return NextResponse.json({ error: 'New password must be at least 4 characters long' }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const rawPassword = newPassword.trim();
    const hashedPassword = await hashPassword(rawPassword);

    const usersCol = await getCollection('users');
    const profilesCol = await getCollection('mentor_profiles');

    let user = await usersCol.findOne({ email: normalizedEmail });

    if (user) {
      await usersCol.updateOne(
        { _id: user._id },
        {
          $set: {
            passwordHash: hashedPassword,
            passwordChangedAt: Date.now(),
            role: 'MENTOR',
            status: 'Active',
            isRevoked: false,
            updatedAt: Date.now(),
          },
        }
      );
    } else {
      // If user doc didn't exist yet, check mentor profile or create user
      const existingProfile = await profilesCol.findOne({
        $or: [{ contactEmail: normalizedEmail }, { email: normalizedEmail }],
      });

      const defaultName = existingProfile?.displayName || existingProfile?.name || normalizedEmail.split('@')[0];
      const newUserDoc = {
        name: defaultName,
        email: normalizedEmail,
        passwordHash: hashedPassword,
        passwordChangedAt: Date.now(),
        role: 'MENTOR',
        status: 'Active',
        isRevoked: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      const res = await usersCol.insertOne(newUserDoc as any);
      user = { ...newUserDoc, _id: res.insertedId } as any;

      if (existingProfile) {
        await profilesCol.updateOne(
          { _id: existingProfile._id },
          { $set: { userId: res.insertedId.toString(), status: 'Active', isRevoked: false, updatedAt: Date.now() } }
        );
      }
    }

    // Ensure mentor_profile is also active and unrevoked
    await profilesCol.updateOne(
      { $or: [{ contactEmail: normalizedEmail }, { email: normalizedEmail }] },
      { $set: { status: 'Active', isRevoked: false, updatedAt: Date.now() } }
    );

    return NextResponse.json({
      success: true,
      message: `Password for ${normalizedEmail} successfully updated.`,
      email: normalizedEmail,
      updatedPassword: rawPassword,
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error';
    console.error('Error changing mentor password by admin:', error);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
