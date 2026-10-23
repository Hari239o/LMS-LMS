import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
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

    const profilesCol = await getCollection<RawDbMentorDoc>('mentor_profiles');
    const mentors = await profilesCol.find({}).sort({ createdAt: -1 }).toArray();

    // Map real profiles, filtering out invalid and dummy test records
    const validMentors = mentors
      .filter((m) => {
        const email = String(m.contactEmail || m.email || '');
        const name = String(m.displayName || m.name || '');
        return !isDummyMentor(email, name);
      })
      .map((m) => {
        const completion = calculateMentorProfileCompletion(m);
        const mentorIdNumber = m.mentorIdNumber || `GNX-MTR-${Math.floor(1000 + Math.random() * 9000)}`;
        const profileCompletion = typeof m.profileCompletion === 'number' ? m.profileCompletion : completion.percentage;
        const is100Percent = profileCompletion >= 100;

        return {
          ...m,
          id: m.id || (typeof m._id === 'string' ? m._id : m._id?.toString()),
          displayName: m.displayName || m.name || 'Mentor Applicant',
          contactEmail: m.contactEmail || m.email || '',
          professionalTitle: m.professionalTitle || 'Curriculum Mentor',
          kycStatus: m.kycStatus || 'PENDING',
          profileCompletion,
          idCardIssued: Boolean(m.idCardIssued || is100Percent),
          mentorIdNumber,
          missingSections: completion.missingSections,
          checklist: completion.checklist,
        };
      });

    return NextResponse.json(validMentors);
  } catch (error: unknown) {
    console.error('Error fetching mentor onboarding:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
