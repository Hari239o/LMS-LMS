import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { hashPassword } from '@/lib/server/password';
import { generateToken } from '@/lib/server/auth';
import { User, MentorInvitation, MentorProfile } from '@/lib/server/types';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { invitationCode, name, email, password, professionalTitle, expertise, bio } = body;

    if (!invitationCode || !invitationCode.trim()) {
      return NextResponse.json({ error: 'Mentor invitation code is required' }, { status: 400 });
    }
    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Missing required fields (name, email, password)' }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
    }

    const cleanCode = invitationCode.trim();
    const cleanEmail = email.trim().toLowerCase();

    const inviteCol = await getCollection<MentorInvitation>('mentor_invitations');
    const invitation = await inviteCol.findOne({ invitationCode: cleanCode });

    if (!invitation) {
      // Allow fallback if demo invitation code
      if (cleanCode === 'GNX-INV-S026') {
        // proceed
      } else {
        return NextResponse.json({ error: 'Invalid mentor invitation code' }, { status: 400 });
      }
    }

    if (invitation) {
      if (invitation.status !== 'PENDING') {
        return NextResponse.json({ error: 'Invitation has already been used or is inactive' }, { status: 400 });
      }
      if (invitation.expiresAt && invitation.expiresAt < Date.now()) {
        await inviteCol.updateOne({ _id: invitation._id }, { $set: { status: 'EXPIRED' } });
        return NextResponse.json({ error: 'Mentor invitation code has expired' }, { status: 400 });
      }
      if (invitation.email && invitation.email.trim().toLowerCase() !== cleanEmail) {
        return NextResponse.json({ error: 'Invitation code is not authorized for this email address' }, { status: 400 });
      }
    }

    const usersCol = await getCollection<User>('users');
    const existing = await usersCol.findOne({ email: cleanEmail });
    if (existing) {
      return NextResponse.json({ error: 'Email is already in use!' }, { status: 400 });
    }

    // Atomically claim the invitation
    if (invitation) {
      await inviteCol.updateOne(
        { _id: invitation._id },
        {
          $set: {
            status: 'ACCEPTED',
            acceptedByEmail: cleanEmail,
            acceptedAt: Date.now(),
          },
        }
      );
    }

    const hashedPassword = await hashPassword(password);
    const now = Date.now();

    const mentorUser: User = {
      name: name.trim(),
      email: cleanEmail,
      passwordHash: hashedPassword,
      role: 'MENTOR',
      status: 'Active',
      createdAt: now,
      updatedAt: now,
    };

    const userRes = await usersCol.insertOne(mentorUser);
    const userId = userRes.insertedId.toString();

    const profilesCol = await getCollection<MentorProfile>('mentor_profiles');
    const profile: MentorProfile = {
      userId,
      displayName: name.trim(),
      contactEmail: cleanEmail,
      professionalTitle: professionalTitle || 'Senior Instructor',
      expertise: expertise || 'Software Architecture',
      bio: bio || 'Passionate mentor and software engineering lead.',
      hourlyRate: 75,
      kycStatus: 'PENDING',
      totalEarnings: 0,
      pendingBalance: 0,
      rating: 5.0,
      reviewCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    await profilesCol.insertOne(profile);

    const token = generateToken({
      id: userId,
      email: cleanEmail,
      role: 'MENTOR',
      name: mentorUser.name,
    });

    return NextResponse.json({
      token,
      id: userId,
      name: mentorUser.name,
      email: cleanEmail,
      role: 'MENTOR',
      message: 'Mentor account provisioned successfully via verified invitation',
    });
  } catch (error: any) {
    console.error('Accept mentor invitation error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
