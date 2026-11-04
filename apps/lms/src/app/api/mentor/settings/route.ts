import { NextResponse } from 'next/server';
import { getCollection, getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { MentorProfile } from '@/lib/server/types';
import { calculateMentorProfileCompletion } from '@/lib/server/mentor-utils';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString() || '';
    const userEmail = (user.email || '').toLowerCase().trim();
    const userName = (user.name || '').trim();

    const profileCol = await getCollection<MentorProfile>('mentor_profiles');
    let profile: MentorProfile | null = await profileCol.findOne({
      $or: [
        ...(userId ? [{ userId }] : []),
        ...(userEmail ? [{ mentorEmail: userEmail }, { contactEmail: userEmail }, { email: userEmail }] : []),
      ] as Array<Record<string, unknown>>,
    });

    const db = await getDb();

    // Query true rating from course_ratings
    const ratings = await db.collection('course_ratings').find({
      $or: [
        ...(userEmail ? [{ mentorEmail: userEmail }] : []),
        ...(userId ? [{ mentorId: userId }] : []),
      ],
    }).toArray().catch(() => []);

    const actualReviewCount = ratings.length;
    const actualRating = actualReviewCount > 0
      ? Number((ratings.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / actualReviewCount).toFixed(1))
      : (typeof profile?.rating === 'number' ? profile.rating : 0.0);

    // Calculate real dynamic assigned courses
    const allCourses = await db.collection('courses').find({}).toArray().catch(() => []);
    const mentorCourseIds = new Set<string>();

    allCourses.forEach((c) => {
      const cRecord = c as unknown as Record<string, unknown>;
      const cId = String(cRecord.id || cRecord._id || '');
      const instructorLower = String(cRecord.instructor || '').toLowerCase().trim();
      const assignedEmailLower = String(cRecord.assignedMentorEmail || '').toLowerCase().trim();
      const assignedNameLower = String(cRecord.assignedMentorName || '').toLowerCase().trim();
      const assignedId = String(cRecord.assignedMentorId || cRecord.mentorId || '').trim();

      const isDirectMatch =
        (assignedEmailLower && assignedEmailLower === userEmail) ||
        (assignedId && assignedId === userId) ||
        (instructorLower && (instructorLower === userEmail || (userName && instructorLower === userName.toLowerCase()))) ||
        (assignedNameLower && userName && assignedNameLower === userName.toLowerCase());

      if (isDirectMatch) {
        if (cId) mentorCourseIds.add(cId);
      }

      if (Array.isArray(cRecord.mentorFolders)) {
        const folders = cRecord.mentorFolders as unknown as Array<Record<string, unknown>>;
        folders.forEach((f) => {
          const fEmail = String(f.mentorEmail || '').toLowerCase().trim();
          const fName = String(f.mentorName || '').toLowerCase().trim();
          const fId = String(f.mentorId || f.id || '');
          if (fEmail === userEmail || (userName && fName === userName.toLowerCase()) || fId === userId) {
            if (cId) mentorCourseIds.add(cId);
            if (f.id) mentorCourseIds.add(String(f.id));
          }
        });
      }
    });

    const assignedCoursesCount = mentorCourseIds.size;

    // Calculate real dynamic students enrolled in mentor courses
    let totalStudents = 0;
    if (mentorCourseIds.size > 0) {
      const courseIdArray = Array.from(mentorCourseIds);
      const enrollments = await db.collection('enrollments').find({
        $or: [
          { courseId: { $in: courseIdArray } },
          { course_id: { $in: courseIdArray } },
        ],
      }).toArray().catch(() => []);

      const studentIds = new Set(enrollments.map((e) => String(e.studentId || e.userId || '')).filter(Boolean));
      totalStudents = studentIds.size;
    }

    if (!profile) {
      profile = {
        userId,
        displayName: user.name,
        contactEmail: user.email,
        professionalTitle: 'Engineering Mentor',
        expertise: 'Software Engineering',
        bio: '',
        hourlyRate: 0,
        kycStatus: 'PENDING',
        totalEarnings: 0,
        pendingBalance: 0,
        rating: actualRating,
        reviewCount: actualReviewCount,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
    } else {
      profile.rating = actualRating;
      profile.reviewCount = actualReviewCount;
    }

    const mentorIdNumber = (profile.mentorIdNumber && /^GNX-MN-\d{3,}$/.test(profile.mentorIdNumber))
      ? profile.mentorIdNumber
      : (user.mentorIdNumber && /^GNX-MN-\d{3,}$/.test(user.mentorIdNumber))
        ? user.mentorIdNumber
        : 'GNX-MN-001';

    // Calculate real dynamic profile completion
    const profileRecord = profile as unknown as Record<string, unknown>;
    const completion = calculateMentorProfileCompletion(profileRecord);

    const teachingAvailability = profileRecord.teachingAvailability || {
      slots: [
        { id: '1', day: 'Tuesday', hours: '2:00 - 4:00 PM', sessionType: 'Live class / Q&A' },
        { id: '2', day: 'Thursday', hours: '10:00 AM - 12:00 PM', sessionType: 'Student office hours' },
        { id: '3', day: 'Friday', hours: '1:00 - 3:00 PM', sessionType: 'Code review sessions' },
      ],
      meetingDuration: '30 minutes',
      minimumNotice: '24 hours',
      acceptBookings: true,
    };

    const joinedDateStr = profile.createdAt
      ? new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase()
      : 'OCT 2024';

    return NextResponse.json({
      ...profile,
      mentorIdNumber,
      rating: actualRating,
      reviewCount: actualReviewCount,
      assignedCoursesCount,
      totalStudents,
      profileCompletion: completion.percentage,
      checklist: completion.checklist,
      teachingAvailability,
      joinedDate: joinedDateStr,
      id: profile.id || profile._id?.toString(),
    });
  } catch (error: unknown) {
    console.error('Error fetching mentor settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString();
    const userEmail = (user.email || '').toLowerCase().trim();
    const body = await req.json();

    const profileCol = await getCollection<MentorProfile>('mentor_profiles');
    await profileCol.updateOne(
      {
        $or: [
          ...(userId ? [{ userId }] : []),
          ...(userEmail ? [{ contactEmail: userEmail }, { mentorEmail: userEmail }] : []),
        ] as Array<Record<string, unknown>>,
      },
      { $set: { ...body, updatedAt: Date.now() } },
      { upsert: true }
    );

    const updated = await profileCol.findOne({
      $or: [
        ...(userId ? [{ userId }] : []),
        ...(userEmail ? [{ contactEmail: userEmail }, { mentorEmail: userEmail }] : []),
      ] as Array<Record<string, unknown>>,
    });
    return NextResponse.json(updated);
  } catch (error: unknown) {
    console.error('Error updating mentor settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
