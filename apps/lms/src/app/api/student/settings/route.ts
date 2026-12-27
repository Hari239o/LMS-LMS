import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { ObjectId } from 'mongodb';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['STUDENT', 'ROLE_STUDENT', 'ADMIN', 'ROLE_ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString() || '';
    const userEmail = (user.email || '').toLowerCase().trim();

    const db = await getDb();
    const userDoc = await db.collection('users').findOne({
      $or: [
        ...(ObjectId.isValid(userId) ? [{ _id: new ObjectId(userId) }] : []),
        ...(userId ? [{ id: userId }] : []),
        ...(userEmail ? [{ email: userEmail }] : []),
      ],
    }).catch(() => null);

    const name = (userDoc?.name || user.name || '').trim();
    const email = (userDoc?.email || user.email || '').trim();
    const phone = (userDoc?.phone || '').trim();
    const location = (userDoc?.location || '').trim();
    const learningGoal = (userDoc?.learningGoal || '').trim();
    const about = (userDoc?.about || userDoc?.bio || '').trim();
    const avatarUrl = (userDoc?.avatarUrl || userDoc?.photoUrl || '').trim();

    // Required fields for 100% profile completion
    const requiredChecklist = [
      { field: 'name', label: 'Full name', value: name },
      { field: 'phone', label: 'Phone number', value: phone },
      { field: 'location', label: 'Location', value: location },
      { field: 'learningGoal', label: 'Learning goal', value: learningGoal },
      { field: 'about', label: 'About you', value: about },
    ];

    const missingFields = requiredChecklist
      .filter((item) => !item.value || item.value.length < 2)
      .map((item) => item.label);

    const completedCount = requiredChecklist.length - missingFields.length;
    const completionPercent = Math.round((completedCount / requiredChecklist.length) * 100);
    const isCompleted = missingFields.length === 0;

    // Send and persist notification if profile is incomplete
    if (!isCompleted) {
      const existingNotif = await db.collection('notifications').findOne({
        type: 'PROFILE_INCOMPLETE',
        $or: [
          ...(userEmail ? [{ targetUserEmail: userEmail }] : []),
          ...(userId ? [{ targetUserId: userId }] : []),
        ],
        read: false,
      }).catch(() => null);

      if (!existingNotif) {
        await db.collection('notifications').insertOne({
          title: 'Action Required: Incomplete Profile Details',
          message: `Your student profile is ${completionPercent}% complete. Missing: ${missingFields.join(', ')}. Please complete your profile in Settings.`,
          type: 'PROFILE_INCOMPLETE',
          targetRole: 'STUDENT',
          targetUserId: userId,
          targetUserEmail: userEmail,
          actionUrl: '/student/settings',
          createdAt: Date.now(),
          read: false,
        }).catch(() => {});
      }
    }

    // Dynamic stats for Student Identity Card
    const mainCoursesList = Array.isArray(userDoc?.mainCourses) && userDoc.mainCourses.length > 0
      ? userDoc.mainCourses
      : Array.isArray(userDoc?.enrolledCourses)
      ? userDoc.enrolledCourses.filter((c: unknown) => typeof c === 'string' && !/^[0-9a-fA-F]{24}$/.test(c) && !c.startsWith('mf-') && !c.includes(':'))
      : [];
    const watchedHoursRaw = typeof userDoc?.learningHours === 'number'
      ? userDoc.learningHours
      : typeof userDoc?.watchedHours === 'number'
      ? userDoc.watchedHours
      : 0;

    const stats = {
      studentIdNumber: userDoc?.studentIdNumber || userDoc?.studentId || `GNX-ST-${(userId || '0001').slice(-4).toUpperCase()}`,
      cohort: userDoc?.cohort || (userDoc?.batch ? `Cohort ${userDoc.batch}` : '2026 — Cohort A'),
      enrolledCount: `${mainCoursesList.length} Active`,
      primaryTrack: userDoc?.referenceCourse || mainCoursesList[0] || userDoc?.course || 'Unassigned',
      hours: watchedHoursRaw,
      certificates: typeof userDoc?.certificatesCount === 'number' ? userDoc.certificatesCount : 0,
      streak: typeof userDoc?.studyStreak === 'number' && userDoc.studyStreak > 0 ? userDoc.studyStreak : 1,
    };

    return NextResponse.json({
      profile: {
        name,
        email,
        phone,
        location,
        learningGoal,
        about,
        avatarUrl,
      },
      stats,
      isCompleted,
      completionPercent,
      missingFields,
    });
  } catch (error: unknown) {
    console.error('Error fetching student settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['STUDENT', 'ROLE_STUDENT', 'ADMIN', 'ROLE_ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString() || '';
    const userEmail = (user.email || '').toLowerCase().trim();

    const body = await req.json();
    const { name, phone, location, learningGoal, about, avatarUrl } = body;

    const trimmedName = typeof name === 'string' ? name.trim() : '';
    const trimmedPhone = typeof phone === 'string' ? phone.trim() : '';
    const trimmedLocation = typeof location === 'string' ? location.trim() : '';
    const trimmedGoal = typeof learningGoal === 'string' ? learningGoal.trim() : '';
    const trimmedAbout = typeof about === 'string' ? about.trim() : '';
    const resolvedAvatar = typeof avatarUrl === 'string' ? avatarUrl.trim() : '';

    const requiredChecklist = [
      { field: 'name', label: 'Full name', value: trimmedName },
      { field: 'phone', label: 'Phone number', value: trimmedPhone },
      { field: 'location', label: 'Location', value: trimmedLocation },
      { field: 'learningGoal', label: 'Learning goal', value: trimmedGoal },
      { field: 'about', label: 'About you', value: trimmedAbout },
    ];

    const missingFields = requiredChecklist
      .filter((item) => !item.value || item.value.length < 2)
      .map((item) => item.label);

    const isCompleted = missingFields.length === 0;
    const completionPercent = Math.round(((requiredChecklist.length - missingFields.length) / requiredChecklist.length) * 100);

    const db = await getDb();
    const filter = {
      $or: [
        ...(ObjectId.isValid(userId) ? [{ _id: new ObjectId(userId) }] : []),
        ...(userId ? [{ id: userId }] : []),
        ...(userEmail ? [{ email: userEmail }] : []),
      ],
    };

    const updateFields: Record<string, unknown> = {
      updatedAt: Date.now(),
      isProfileCompleted: isCompleted,
    };

    if (trimmedName) updateFields.name = trimmedName;
    updateFields.phone = trimmedPhone;
    updateFields.location = trimmedLocation;
    updateFields.learningGoal = trimmedGoal;
    updateFields.about = trimmedAbout;
    updateFields.bio = trimmedAbout;
    if (resolvedAvatar) updateFields.avatarUrl = resolvedAvatar;

    await db.collection('users').updateOne(filter, { $set: updateFields });

    // Handle notifications
    if (isCompleted) {
      // Mark incomplete notifications as read
      await db.collection('notifications').updateMany(
        {
          type: 'PROFILE_INCOMPLETE',
          $or: [
            ...(userEmail ? [{ targetUserEmail: userEmail }] : []),
            ...(userId ? [{ targetUserId: userId }] : []),
          ],
        },
        { $set: { read: true, resolvedAt: Date.now() } }
      ).catch(() => {});

      // Add profile completed notification
      await db.collection('notifications').insertOne({
        title: 'Profile Complete & Verified',
        message: 'Your student profile details have been successfully completed and verified.',
        type: 'PROFILE_COMPLETED',
        targetRole: 'STUDENT',
        targetUserId: userId,
        targetUserEmail: userEmail,
        createdAt: Date.now(),
        read: false,
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      isCompleted,
      completionPercent,
      missingFields,
      profile: {
        name: trimmedName,
        email: userEmail,
        phone: trimmedPhone,
        location: trimmedLocation,
        learningGoal: trimmedGoal,
        about: trimmedAbout,
        avatarUrl: resolvedAvatar || user.avatarUrl || '',
      },
    });
  } catch (error: unknown) {
    console.error('Error updating student settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
