import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { calculateMentorProfileCompletion, MentorProfileInput } from '@/lib/server/mentor-utils';

interface RawDbMentorDoc extends MentorProfileInput {
  _id?: { toString: () => string } | string;
  id?: string;
  userId?: string;
  name?: string;
}

function isDummyMentor(email: string, name: string): boolean {
  if (!email || email === 'undefined') return true;
  if (!name || name === 'undefined') return true;

  const lowerEmail = email.toLowerCase().trim();
  const lowerName = name.toLowerCase().trim();

  const dummyEmailPatterns = [
    '@example.com',
    'mentor.test',
    'mentor.toapprove',
    'reuse.mentor',
    'portal.mentor',
    'mentor_a_',
    'mentor_b_',
    'test@',
  ];

  const dummyNamePatterns = [
    'dr. test mentor',
    'mentor toapprove',
    'reuse mentor',
    'mentor alpha',
    'mentor beta',
    'test mentor',
  ];

  if (dummyEmailPatterns.some((pattern) => lowerEmail.includes(pattern))) {
    return true;
  }

  if (dummyNamePatterns.some((pattern) => lowerName.includes(pattern))) {
    return true;
  }

  return false;
}

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const db = await getDb();
    const profilesCol = db.collection<RawDbMentorDoc>('mentor_profiles');
    const mentors = await profilesCol.find({}).sort({ createdAt: -1 }).toArray();

    // Also fetch users with role 'MENTOR' or 'Mentor' to ensure registered mentors are available
    const usersCol = db.collection('users');
    const mentorUsers = await usersCol
      .find({ role: { $in: ['Mentor', 'MENTOR', 'ROLE_MENTOR'] } })
      .toArray();

    const existingEmails = new Set(
      mentors.map((m) => String(m.contactEmail || m.email || '').toLowerCase().trim())
    );

    // Map real profiles, filtering out invalid and dummy test records
    const validMentors = mentors
      .filter((m) => {
        const email = String(m.contactEmail || m.email || '');
        const name = String(m.displayName || m.name || '');
        return !isDummyMentor(email, name);
      })
      .map((m, idx) => {
        const completion = calculateMentorProfileCompletion(m);
        const rawMentorId = typeof m.mentorIdNumber === 'string' ? m.mentorIdNumber : '';
        const mentorIdNumber = /^GNX-MN-\d{3,}$/.test(rawMentorId)
          ? rawMentorId
          : `GNX-MN-${String(idx + 1).padStart(3, '0')}`;
        const profileCompletion = typeof m.profileCompletion === 'number' ? m.profileCompletion : completion.percentage;
        const is100Percent = profileCompletion >= 100;

        const rawKyc = String(m.kycStatus || '').toUpperCase();
        const rawStatus = String((m as any).status || '').toUpperCase();
        const isRevoked = rawKyc === 'REVOKED' || rawKyc === 'REJECTED' || rawStatus === 'REVOKED' || (m as any).isRevoked === true;

        return {
          ...m,
          id: m.id || (typeof m._id === 'string' ? m._id : m._id?.toString()),
          displayName: m.displayName || m.name || 'Mentor Applicant',
          contactEmail: m.contactEmail || m.email || '',
          professionalTitle: m.professionalTitle || 'Curriculum Mentor',
          kycStatus: isRevoked ? 'REVOKED' : m.kycStatus || (is100Percent ? 'APPROVED' : 'PENDING'),
          status: isRevoked ? 'REVOKED' : (m as any).status || 'Active',
          profileCompletion,
          idCardIssued: Boolean(m.idCardIssued || is100Percent),
          mentorIdNumber,
          missingSections: completion.missingSections,
          checklist: completion.checklist,
          rating: typeof m.rating === 'number' ? m.rating : 0.0,
          ratingsCount: typeof m.ratingsCount === 'number' ? m.ratingsCount : 0,
        };
      });

    // Add any mentor users who don't have a profile yet (initial access granted stage)
    mentorUsers.forEach((u, idx) => {
      const email = String(u.email || '').toLowerCase().trim();
      if (!existingEmails.has(email) && !isDummyMentor(email, u.name || '')) {
        const rawUserId = typeof u.mentorIdNumber === 'string' ? u.mentorIdNumber : '';
        const mentorIdNumber = /^GNX-MN-\d{3,}$/.test(rawUserId)
          ? rawUserId
          : `GNX-MN-${String(validMentors.length + idx + 1).padStart(3, '0')}`;
        const uStatus = ((u as any).status || '').toUpperCase();
        const isUserRevoked = uStatus === 'REVOKED' || (u as any).isRevoked === true;

        validMentors.push({
          id: u._id.toString(),
          userId: u._id.toString(),
          displayName: u.name || `Mentor Applicant ${idx + 1}`,
          contactEmail: u.email,
          professionalTitle: 'Curriculum Mentor',
          kycStatus: isUserRevoked ? 'REVOKED' : 'PENDING',
          status: isUserRevoked ? 'REVOKED' : (u as any).status || 'Active',
          profileCompletion: 10, // Initial stage: email granted, pending KYC & banking
          idCardIssued: false,
          mentorIdNumber,
          rating: typeof (u as any).rating === 'number' ? (u as any).rating : 0.0,
          ratingsCount: typeof (u as any).ratingsCount === 'number' ? (u as any).ratingsCount : 0,
          expertise: 'Setup in progress',
          missingSections: ['Profile Photo', 'Personal Information', 'Professional Expertise', 'Government Identity (KYC)', 'Banking & Payout Credentials'],
          checklist: {
            emailGranted: true,
            personalInfo: false,
            professionalExpertise: false,
            kycIdentity: false,
            bankingDetails: false,
          },
        } as unknown as (typeof validMentors)[number]);
      }
    });

    return NextResponse.json(validMentors);
  } catch (error: unknown) {
    console.error('Error fetching mentor onboarding:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
