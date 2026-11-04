import { NextResponse } from 'next/server';
import { getCollection, getDb } from '@/lib/server/db';
import { authenticateRequest, AuthResult } from '@/lib/server/auth';
import { calculateMentorProfileCompletion } from '@/lib/server/mentor-utils';
import { generateUniqueMentorId } from '@/lib/server/id-generator';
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
    const { email, displayName, professionalTitle, initialNote, password } = body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid mentor email address is required' }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const usersCol = await getCollection('users');
    const profilesCol = await getCollection('mentor_profiles');

    // 1. Password setup for direct mentor sign-in
    if (!password || typeof password !== 'string' || password.trim().length < 4) {
      return NextResponse.json(
        { error: 'Mentor sign-in password is required (minimum 4 characters)' },
        { status: 400 }
      );
    }
    const rawPassword = password.trim();
    const hashedPassword = await hashPassword(rawPassword);

    // 2. Check or create User account
    const existingUser = await usersCol.findOne({ email: normalizedEmail });
    let userId: string;

    if (existingUser) {
      userId = existingUser._id?.toString() || existingUser.id;
      await usersCol.updateOne(
        { _id: existingUser._id },
        { 
          $set: { 
            role: 'MENTOR',
            passwordHash: hashedPassword,
            passwordChangedAt: Date.now(),
            status: 'Active', 
            isRevoked: false,
            updatedAt: Date.now() 
          } 
        }
      );
    } else {
      const defaultName = displayName?.trim() || normalizedEmail.split('@')[0].replace(/[._]/g, ' ');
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
      const insertResult = await usersCol.insertOne(newUserDoc);
      userId = insertResult.insertedId.toString();
    }

    // 2. Generate unique mentor ID number (GNX-MN-001 format)
    const db = await getDb();
    const mentorIdNumber = await generateUniqueMentorId(db);

    // 3. Check or create Mentor Profile
    const existingProfile = await profilesCol.findOne({
      $or: [{ userId }, { contactEmail: normalizedEmail }],
    });

    let profileDoc: Record<string, unknown> & {
      _id?: unknown;
      id?: string;
      displayName?: string;
      professionalTitle?: string;
      profileCompletion?: number;
      kycStatus?: string;
      idCardIssued?: boolean;
      mentorIdNumber?: string;
      status?: string;
      isRevoked?: boolean;
    };
    if (existingProfile) {
      const updatedProfile = {
        ...existingProfile,
        userId: userId || existingProfile.userId,
        contactEmail: normalizedEmail,
        displayName: displayName?.trim() || existingProfile.displayName || normalizedEmail.split('@')[0],
        professionalTitle: professionalTitle?.trim() || existingProfile.professionalTitle || 'Curriculum Mentor',
        status: 'Active',
        isRevoked: false,
        kycStatus: (existingProfile.kycStatus === 'REVOKED' || existingProfile.kycStatus === 'REJECTED') ? 'VERIFIED' : (existingProfile.kycStatus || 'VERIFIED'),
        updatedAt: Date.now(),
      };

      const completion = calculateMentorProfileCompletion(updatedProfile);
      updatedProfile.profileCompletion = completion.percentage;
      updatedProfile.idCardIssued = completion.isComplete;
      if (!updatedProfile.mentorIdNumber) {
        updatedProfile.mentorIdNumber = mentorIdNumber;
      }

      await profilesCol.updateOne(
        { _id: existingProfile._id },
        { $set: updatedProfile }
      );
      profileDoc = updatedProfile;
    } else {
      const initialProfile = {
        userId,
        displayName: displayName?.trim() || normalizedEmail.split('@')[0].replace(/[._]/g, ' '),
        contactEmail: normalizedEmail,
        professionalTitle: professionalTitle?.trim() || 'Curriculum Mentor',
        expertise: '',
        bio: '',
        phone: '',
        idType: '',
        idNumber: '',
        idNumberMasked: '',
        bankName: '',
        accountNumber: '',
        accountNumberMasked: '',
        ifscRouting: '',
        accountHolderName: '',
        kycStatus: 'VERIFIED',
        status: 'Active',
        isRevoked: false,
        profileCompletion: 10, // Initial 10% for granted email access
        idCardIssued: false,
        mentorIdNumber,
        accessGrantedAt: Date.now(),
        initialNote: initialNote || '',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const insertProfileResult = await profilesCol.insertOne(initialProfile);
      profileDoc = { ...initialProfile, _id: insertProfileResult.insertedId };
    }

    const host = req.headers.get('host') || 'localhost:3002';
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const loginUrl = `${protocol}://${host}/login`;
    const accessUrl = `${protocol}://${host}/mentor/profile?email=${encodeURIComponent(normalizedEmail)}`;

    return NextResponse.json({
      success: true,
      message: `Access successfully granted to mentor ${normalizedEmail}`,
      credentials: {
        email: normalizedEmail,
        password: rawPassword,
        loginUrl,
      },
      mentor: {
        id: profileDoc._id?.toString() || profileDoc.id,
        userId,
        displayName: profileDoc.displayName,
        contactEmail: normalizedEmail,
        professionalTitle: profileDoc.professionalTitle,
        profileCompletion: profileDoc.profileCompletion || 10,
        kycStatus: profileDoc.kycStatus || 'PENDING',
        idCardIssued: Boolean(profileDoc.idCardIssued),
        mentorIdNumber: profileDoc.mentorIdNumber || mentorIdNumber,
      },
      accessUrl,
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error';
    console.error('Error in grant-access:', error);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
