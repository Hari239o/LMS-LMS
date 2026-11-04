import { Db } from 'mongodb';

/**
 * Generates a strictly unique, sequential Mentor ID in the format: GNX-MN-001, GNX-MN-002, etc.
 * Guarantees zero duplicate IDs and consistent formatting.
 */
export async function generateUniqueMentorId(db: Db): Promise<string> {
  const profilesCol = db.collection('mentor_profiles');
  const usersCol = db.collection('users');

  // Fetch all existing mentorIdNumbers across mentor_profiles and users
  const [profileDocs, userDocs] = await Promise.all([
    profilesCol.find({ mentorIdNumber: { $exists: true, $ne: '' } }, { projection: { mentorIdNumber: 1 } }).toArray(),
    usersCol.find({ mentorIdNumber: { $exists: true, $ne: '' } }, { projection: { mentorIdNumber: 1 } }).toArray(),
  ]);

  const existingIds = new Set<string>();
  let highestNum = 0;

  const checkAndRecord = (idStr: unknown) => {
    if (typeof idStr !== 'string') return;
    const clean = idStr.trim().toUpperCase();
    if (!clean) return;
    existingIds.add(clean);

    // Match GNX-MN-001 or GNX-MN-1
    const match = clean.match(/^GNX-MN-(\d+)$/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!isNaN(num) && num > highestNum) {
        highestNum = num;
      }
    }
  };

  profileDocs.forEach((d) => checkAndRecord(d.mentorIdNumber));
  userDocs.forEach((u) => checkAndRecord(u.mentorIdNumber));

  let nextNum = highestNum + 1;
  let candidate = `GNX-MN-${String(nextNum).padStart(3, '0')}`;

  while (existingIds.has(candidate)) {
    nextNum += 1;
    candidate = `GNX-MN-${String(nextNum).padStart(3, '0')}`;
  }

  return candidate;
}

/**
 * Generates a strictly unique, sequential Student ID in the format: GNX-ST-0001, GNX-ST-0002, etc.
 * Guarantees zero duplicate IDs and consistent formatting.
 */
export async function generateUniqueStudentId(db: Db): Promise<string> {
  const usersCol = db.collection('users');

  // Fetch all existing student IDs across users collection
  const userDocs = await usersCol
    .find(
      {
        $or: [
          { studentIdNumber: { $exists: true, $ne: '' } },
          { studentId: { $exists: true, $ne: '' } },
        ],
      },
      { projection: { studentIdNumber: 1, studentId: 1 } }
    )
    .toArray();

  const existingIds = new Set<string>();
  let highestNum = 0;

  const checkAndRecord = (idStr: unknown) => {
    if (typeof idStr !== 'string') return;
    const clean = idStr.trim().toUpperCase();
    if (!clean) return;
    existingIds.add(clean);

    // Match GNX-ST-0001 or GNX-ST-1
    const match = clean.match(/^GNX-ST-(\d+)$/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!isNaN(num) && num > highestNum) {
        highestNum = num;
      }
    }
  };

  userDocs.forEach((u) => {
    checkAndRecord(u.studentIdNumber);
    checkAndRecord(u.studentId);
  });

  let nextNum = highestNum + 1;
  let candidate = `GNX-ST-${String(nextNum).padStart(4, '0')}`;

  while (existingIds.has(candidate)) {
    nextNum += 1;
    candidate = `GNX-ST-${String(nextNum).padStart(4, '0')}`;
  }

  return candidate;
}

/**
 * One-time / on-demand migration to ensure existing mentor and student profiles
 * have valid, unique GNX-MN-xxx and GNX-ST-xxxx IDs without any mismatch.
 */
export async function ensureNormalizedUniqueIds(db: Db): Promise<{ migratedMentors: number; migratedStudents: number }> {
  let migratedMentors = 0;
  let migratedStudents = 0;

  const profilesCol = db.collection('mentor_profiles');
  const usersCol = db.collection('users');

  // 1. Normalize Mentor Profiles
  const mentors = await profilesCol.find({}).sort({ createdAt: 1 }).toArray();
  const assignedMentorIds = new Set<string>();
  let currentMentorNum = 1;

  for (const m of mentors) {
    const rawId = (m.mentorIdNumber || '').trim().toUpperCase();
    const isValidFormat = /^GNX-MN-\d{3,}$/.test(rawId);

    if (isValidFormat && !assignedMentorIds.has(rawId)) {
      assignedMentorIds.add(rawId);
    } else {
      // Generate new sequential ID
      let candidate = `GNX-MN-${String(currentMentorNum).padStart(3, '0')}`;
      while (assignedMentorIds.has(candidate)) {
        currentMentorNum += 1;
        candidate = `GNX-MN-${String(currentMentorNum).padStart(3, '0')}`;
      }
      assignedMentorIds.add(candidate);
      currentMentorNum += 1;

      await profilesCol.updateOne(
        { _id: m._id },
        { $set: { mentorIdNumber: candidate, updatedAt: Date.now() } }
      );

      // Also sync to users collection if matching user exists
      if (m.contactEmail) {
        await usersCol.updateMany(
          { email: m.contactEmail.toLowerCase().trim() },
          { $set: { mentorIdNumber: candidate, updatedAt: Date.now() } }
        );
      }
      migratedMentors += 1;
    }
  }

  // 2. Normalize Students in users collection
  const students = await usersCol
    .find({ role: { $in: ['STUDENT', 'student', 'ROLE_STUDENT'] } })
    .sort({ createdAt: 1 })
    .toArray();

  const assignedStudentIds = new Set<string>();
  let currentStudentNum = 1;

  for (const s of students) {
    const rawId = (s.studentIdNumber || s.studentId || '').trim().toUpperCase();
    const isValidFormat = /^GNX-ST-\d{4,}$/.test(rawId);

    if (isValidFormat && !assignedStudentIds.has(rawId)) {
      assignedStudentIds.add(rawId);
    } else {
      let candidate = `GNX-ST-${String(currentStudentNum).padStart(4, '0')}`;
      while (assignedStudentIds.has(candidate)) {
        currentStudentNum += 1;
        candidate = `GNX-ST-${String(currentStudentNum).padStart(4, '0')}`;
      }
      assignedStudentIds.add(candidate);
      currentStudentNum += 1;

      await usersCol.updateOne(
        { _id: s._id },
        { $set: { studentIdNumber: candidate, studentId: candidate, updatedAt: Date.now() } }
      );
      migratedStudents += 1;
    }
  }

  return { migratedMentors, migratedStudents };
}
