import { NextResponse } from 'next/server';
import { getCollection, getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { calculateMentorProfileCompletion } from '@/lib/server/mentor-utils';
import { generateUniqueMentorId } from '@/lib/server/id-generator';
import { ObjectId } from 'mongodb';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json(
        { error: authResult.error || 'Forbidden' },
        { status: authResult.status || 403 }
      );
    }

    const isAdmin = String(authResult.user.role || '').toUpperCase().includes('ADMIN');
    const { searchParams } = new URL(req.url);
    const queryEmail = searchParams.get('email')?.trim().toLowerCase();
    const queryUserId = searchParams.get('userId')?.trim();

    let userEmail = authResult.user.email?.toLowerCase();
    let userId = authResult.user.id || authResult.user._id?.toString();
    if (isAdmin) {
      if (queryEmail) userEmail = queryEmail;
      if (queryUserId) userId = queryUserId;
    }

    if (!userEmail && !userId) {
      return NextResponse.json({ error: 'Mentor email or authentication required' }, { status: 400 });
    }

    const profilesCol = await getCollection('mentor_profiles');
    const usersCol = await getCollection('users');

    const queryConditions: Record<string, unknown>[] = [];
    if (userId) queryConditions.push({ userId });
    if (userEmail) queryConditions.push({ contactEmail: userEmail });

    let profile = await profilesCol.findOne({ $or: queryConditions });

    if (!profile) {
      // Check if user exists in users collection
      const userDoc = userEmail ? await usersCol.findOne({ email: userEmail }) : null;
      const resolvedUserId = userId || userDoc?._id?.toString() || new ObjectId().toString();
      const defaultName = userDoc?.name || (userEmail ? userEmail.split('@')[0].replace(/[._]/g, ' ') : 'Mentor Applicant');

      const db = await getDb();
      const uniqueMentorId = await generateUniqueMentorId(db);

      const newProfile = {
        userId: resolvedUserId,
        displayName: defaultName,
        contactEmail: userEmail || '',
        professionalTitle: 'Curriculum Mentor',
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
        accountHolderName: defaultName,
        kycStatus: 'PENDING',
        profileCompletion: 10,
        idCardIssued: false,
        mentorIdNumber: uniqueMentorId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const insertRes = await profilesCol.insertOne(newProfile);
      profile = { ...newProfile, _id: insertRes.insertedId };
    } else if (!profile.mentorIdNumber || !/^GNX-MN-\d{3,}$/.test(profile.mentorIdNumber)) {
      // Normalize existing mentor ID to GNX-MN-xxx format
      const db = await getDb();
      const uniqueMentorId = await generateUniqueMentorId(db);
      await profilesCol.updateOne({ _id: profile._id }, { $set: { mentorIdNumber: uniqueMentorId, updatedAt: Date.now() } });
      profile.mentorIdNumber = uniqueMentorId;
      if (profile.contactEmail) {
        await usersCol.updateMany(
          { email: profile.contactEmail.toLowerCase().trim() },
          { $set: { mentorIdNumber: uniqueMentorId, updatedAt: Date.now() } }
        );
      }
    }

    // Always calculate fresh completion
    const completion = calculateMentorProfileCompletion(profile);
    const isComplete = completion.percentage >= 100;

    const responseData = {
      ...profile,
      id: profile.id || profile._id?.toString(),
      profileCompletion: completion.percentage,
      idCardIssued: Boolean(profile.idCardIssued || isComplete),
      checklist: completion.checklist,
      missingSections: completion.missingSections,
    };

    return NextResponse.json(responseData);
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error';
    console.error('Error fetching mentor profile:', error);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json(
        { error: authResult.error || 'Forbidden' },
        { status: authResult.status || 403 }
      );
    }

    const isAdmin = String(authResult.user.role || '').toUpperCase().includes('ADMIN');
    const body = await req.json();
    const {
      email,
      userId: bodyUserId,
      displayName,
      phone,
      bio,
      avatarUrl,
      professionalTitle,
      expertise,
      yearsOfExperience,
      website,
      linkedinUrl,
      githubUrl,
      idType,
      idNumber,
      bankName,
      accountNumber,
      ifscRouting,
      accountHolderName,
    } = body;

    let targetEmail = authResult.user.email?.toLowerCase();
    let targetUserId = authResult.user.id || authResult.user._id?.toString();
    if (isAdmin) {
      if (email?.trim()) targetEmail = email.trim().toLowerCase();
      if (bodyUserId) targetUserId = bodyUserId;
    }

    if (!targetEmail && !targetUserId) {
      return NextResponse.json({ error: 'Mentor email or userId is required to update profile' }, { status: 400 });
    }

    const profilesCol = await getCollection('mentor_profiles');
    const usersCol = await getCollection('users');

    const queryConditions: Record<string, unknown>[] = [];
    if (targetUserId) queryConditions.push({ userId: targetUserId });
    if (targetEmail) queryConditions.push({ contactEmail: targetEmail });

    const existing = await profilesCol.findOne({ $or: queryConditions });

    const maskedAcc = accountNumber
      ? `•••• •••• ${accountNumber.replace(/\s+/g, '').slice(-4)}`
      : (typeof existing?.accountNumberMasked === 'string' ? existing.accountNumberMasked : '');
    const maskedId = idNumber
      ? `••••••••${idNumber.slice(-4)}`
      : (typeof existing?.idNumberMasked === 'string' ? existing.idNumberMasked : '');

    const updateFields: Record<string, unknown> = {
      updatedAt: Date.now(),
    };

    if (displayName !== undefined) updateFields.displayName = displayName.trim();
    if (phone !== undefined) updateFields.phone = phone.trim();
    if (bio !== undefined) updateFields.bio = bio.trim();
    if (avatarUrl !== undefined) updateFields.avatarUrl = avatarUrl.trim();
    if (professionalTitle !== undefined) updateFields.professionalTitle = professionalTitle.trim();
    if (expertise !== undefined) updateFields.expertise = expertise.trim();
    if (yearsOfExperience !== undefined) updateFields.yearsOfExperience = Number(yearsOfExperience) || 0;
    if (website !== undefined) updateFields.website = website.trim();
    if (linkedinUrl !== undefined) updateFields.linkedinUrl = linkedinUrl.trim();
    if (githubUrl !== undefined) updateFields.githubUrl = githubUrl.trim();
    if (idType !== undefined) updateFields.idType = idType.trim();
    if (idNumber !== undefined) {
      updateFields.idNumber = idNumber.trim();
      updateFields.idNumberMasked = maskedId;
    }
    if (bankName !== undefined) updateFields.bankName = bankName.trim();
    if (accountNumber !== undefined) {
      updateFields.accountNumber = accountNumber.trim();
      updateFields.accountNumberMasked = maskedAcc;
    }
    if (ifscRouting !== undefined) updateFields.ifscRouting = ifscRouting.trim();
    if (accountHolderName !== undefined) updateFields.accountHolderName = accountHolderName.trim();

    // Preserve or generate strictly unique mentorIdNumber (GNX-MN-001 format)
    if (!existing?.mentorIdNumber || !/^GNX-MN-\d{3,}$/.test(existing.mentorIdNumber)) {
      const db = await getDb();
      updateFields.mentorIdNumber = await generateUniqueMentorId(db);
    }

    const candidateProfile = {
      ...(existing || {}),
      ...updateFields,
      contactEmail: targetEmail || existing?.contactEmail,
    };

    const completion = calculateMentorProfileCompletion(candidateProfile);
    updateFields.profileCompletion = completion.percentage;
    updateFields.idCardIssued = completion.isComplete;

    if (completion.isComplete) {
      updateFields.profileCompletedAt = Date.now();
      // If was strictly pending, mark ready for approval or verified
      if (existing?.kycStatus === 'PENDING') {
        updateFields.kycStatus = 'VERIFIED';
      }
    }

    if (existing) {
      await profilesCol.updateOne({ _id: existing._id }, { $set: updateFields });
    } else {
      const newDoc = {
        userId: targetUserId || new ObjectId().toString(),
        contactEmail: targetEmail,
        createdAt: Date.now(),
        ...updateFields,
      };
      await profilesCol.insertOne(newDoc);
    }

    // Sync mentorIdNumber to users collection for consistent student/admin views
    const finalMentorId = (updateFields.mentorIdNumber || existing?.mentorIdNumber) as string | undefined;
    if (finalMentorId && targetEmail) {
      await usersCol.updateMany(
        { email: targetEmail },
        { $set: { mentorIdNumber: finalMentorId, updatedAt: Date.now() } }
      );
    }

    // Also update users collection name if displayName changed
    if (displayName && (targetUserId || targetEmail)) {
      const userFilter: Record<string, unknown> = {};
      if (targetUserId) {
        try {
          userFilter._id = new ObjectId(targetUserId);
        } catch {
          userFilter.id = targetUserId;
        }
      } else {
        userFilter.email = targetEmail;
      }
      await usersCol.updateOne(userFilter, { $set: { name: displayName.trim(), updatedAt: Date.now() } });
    }

    const updated = await profilesCol.findOne({ $or: queryConditions });

    return NextResponse.json({
      success: true,
      message: completion.isComplete
        ? '100% Profile Completed! Official GEONIXA Mentor ID Card is now unlocked and issued!'
        : `Profile saved successfully (${completion.percentage}% complete).`,
      profile: {
        ...updated,
        id: updated?._id?.toString(),
        checklist: completion.checklist,
        missingSections: completion.missingSections,
        idCardIssued: completion.isComplete,
      },
    });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : 'Internal Server Error';
    console.error('Error updating mentor profile:', error);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
