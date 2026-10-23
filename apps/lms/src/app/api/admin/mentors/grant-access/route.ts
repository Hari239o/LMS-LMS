import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { calculateMentorProfileCompletion } from '@/lib/server/mentor-utils';

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { email, displayName, professionalTitle, initialNote } = body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid mentor email address is required' }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const usersCol = await getCollection('users');
    const profilesCol = await getCollection('mentor_profiles');

    // 1. Check or create User account
    const existingUser = await usersCol.findOne({ email: normalizedEmail });
    let userId: string;

    if (existingUser) {
      userId = existingUser._id?.toString() || existingUser.id;
      await usersCol.updateOne(
        { _id: existingUser._id },
        { 
          $set: { 
            role: 'MENTOR', 
            status: existingUser.status || 'Active', 
            updatedAt: Date.now() 
          } 
        }
      );
    } else {
      const defaultName = displayName?.trim() || normalizedEmail.split('@')[0].replace(/[._]/g, ' ');
      const newUserDoc = {
        name: defaultName,
        email: normalizedEmail,
        role: 'MENTOR',
        status: 'Active',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      const insertResult = await usersCol.insertOne(newUserDoc);
      userId = insertResult.insertedId.toString();
    }

    // 2. Generate unique mentor ID number
    const mentorIdNumber = `GNX-MTR-${Math.floor(1000 + Math.random() * 9000)}`;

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
    };
    if (existingProfile) {
      const updatedProfile = {
        ...existingProfile,
        userId: userId || existingProfile.userId,
        contactEmail: normalizedEmail,
        displayName: displayName?.trim() || existingProfile.displayName || normalizedEmail.split('@')[0],
        professionalTitle: professionalTitle?.trim() || existingProfile.professionalTitle || 'Curriculum Mentor',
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
        kycStatus: 'PENDING',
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
    const accessUrl = `${protocol}://${host}/mentor/profile?email=${encodeURIComponent(normalizedEmail)}`;

    return NextResponse.json({
      success: true,
      message: `Access successfully granted to mentor ${normalizedEmail}`,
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
