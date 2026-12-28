import { Db, Document, ObjectId } from 'mongodb';
import { Course, CourseClass, MentorFolder, User } from './types';
import { signStreamTicket } from './stream-token';

export type NormalizedRole = 'ADMIN' | 'MENTOR' | 'STUDENT' | 'GUEST';

export function normalizeUserRole(role?: string | null): NormalizedRole {
  const upper = String(role || '').toUpperCase().replace(/^ROLE_/, '').trim();
  if (upper === 'ADMIN' || upper === 'SUPER_ADMIN') return 'ADMIN';
  if (upper === 'MENTOR') return 'MENTOR';
  if (upper === 'STUDENT') return 'STUDENT';
  return 'GUEST';
}

export interface StudentEnrollmentContext {
  userId: string;
  userEmail: string;
  role: NormalizedRole;
  tokens: Set<string>;
  rawTokens: string[];
  hasBatchRestrictions: boolean;
}

export async function getStudentEnrollmentContext(
  db: Db,
  user: (User & { _id?: ObjectId | string }) | null | undefined
): Promise<StudentEnrollmentContext> {
  if (!user) {
    return {
      userId: '',
      userEmail: '',
      role: 'GUEST',
      tokens: new Set<string>(),
      rawTokens: [],
      hasBatchRestrictions: false,
    };
  }

  const role = normalizeUserRole(user.role);
  const userEmail = (user.email || '').toLowerCase().trim();
  const initialId = (user.id || user._id?.toString() || '').trim();

  const userDoc = await db
    .collection<User>('users')
    .findOne({
      $or: [
        ...(initialId && ObjectId.isValid(initialId) ? [{ _id: new ObjectId(initialId) }] : []),
        ...(initialId ? [{ id: initialId }] : []),
        ...(userEmail ? [{ email: userEmail }] : []),
      ],
    } as Record<string, unknown>)
    .catch(() => null);

  const userId = (userDoc?.id || userDoc?._id?.toString() || initialId).trim();
  const effectiveEmail = (userDoc?.email || userEmail).toLowerCase().trim();

  const rawTokens: string[] = [];
  let hasBatchRestrictions = false;
  const pushAll = (val: unknown, isBatch = false) => {
    if (Array.isArray(val)) {
      for (const item of val) {
        if (typeof item === 'string' && item.trim()) {
          rawTokens.push(item.trim());
          if (isBatch) hasBatchRestrictions = true;
        }
      }
    } else if (typeof val === 'string' && val.trim()) {
      rawTokens.push(val.trim());
      if (isBatch) hasBatchRestrictions = true;
    }
  };

  if (userDoc) {
    const doc = userDoc as unknown as Record<string, unknown>;
    pushAll(doc.enrolledCourses);
    pushAll(doc.assignedCourses);
    pushAll(doc.batches, true);
    pushAll(doc.mainCourses);
    pushAll(doc.referenceCourses);
    pushAll(doc.batch, true);
    pushAll(doc.courseId);
    pushAll(doc.referenceCourse);
  } else {
    const doc = user as unknown as Record<string, unknown>;
    pushAll(doc.enrolledCourses);
    pushAll(doc.assignedCourses);
    pushAll(doc.batches, true);
    pushAll(doc.mainCourses);
    pushAll(doc.referenceCourses);
    pushAll(doc.batch, true);
    pushAll(doc.courseId);
    pushAll(doc.referenceCourse);
  }

  if (effectiveEmail) {
    const escapedEmail = effectiveEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const studentBatches = await db
      .collection('batches')
      .find({ studentEmails: { $regex: `^${escapedEmail}$`, $options: 'i' } })
      .toArray()
      .catch(() => []);
    for (const b of studentBatches as Document[]) {
      if (b.name) {
        rawTokens.push(String(b.name));
        hasBatchRestrictions = true;
      }
      if (b.courseName) rawTokens.push(String(b.courseName));
      if (b.courseId) rawTokens.push(String(b.courseId));
    }
  }

  const tokens = new Set(
    rawTokens.map((t) => t.toLowerCase().trim()).filter(Boolean)
  );

  return {
    userId,
    userEmail: effectiveEmail,
    role,
    tokens,
    rawTokens,
    hasBatchRestrictions,
  };
}

export function isStudentAssignedToCourseLevel(
  course: Course & { _id?: ObjectId | string },
  ctx: StudentEnrollmentContext
): boolean {
  if (ctx.role === 'ADMIN') return true;
  if (ctx.role === 'GUEST') return false;

  const cObjId = (course._id?.toString() || '').toLowerCase().trim();
  const cCustomId = (course.id || '').toLowerCase().trim();
  const cCode = (course.code || '').toLowerCase().trim();
  const cTitle = (course.title || course.name || '').toLowerCase().trim();

  const courseRecord = course as unknown as Record<string, unknown>;
  const enrolledStudents: string[] = [
    ...(Array.isArray(courseRecord.enrolledStudents) ? courseRecord.enrolledStudents : []),
    ...(Array.isArray(courseRecord.assignedStudentEmails) ? courseRecord.assignedStudentEmails : []),
    ...(Array.isArray(courseRecord.assignedStudentIds) ? courseRecord.assignedStudentIds : []),
  ].map((e) => String(e).toLowerCase().trim());

  if (ctx.userEmail && enrolledStudents.includes(ctx.userEmail)) return true;
  if (ctx.userId && enrolledStudents.includes(ctx.userId.toLowerCase())) return true;

  return (
    (Boolean(cObjId) && ctx.tokens.has(cObjId)) ||
    (Boolean(cCustomId) && ctx.tokens.has(cCustomId)) ||
    (Boolean(cCode) && ctx.tokens.has(cCode)) ||
    (Boolean(cTitle) && ctx.tokens.has(cTitle))
  );
}

export function isStudentAssignedToFolderStrict(
  course: Course & { _id?: ObjectId | string },
  folder: MentorFolder,
  ctx: StudentEnrollmentContext
): boolean {
  if (ctx.role === 'ADMIN') return true;
  if (ctx.role === 'GUEST') return false;

  const fRecord = folder as unknown as Record<string, unknown>;
  const assignedEmails = [
    ...(Array.isArray(folder.assignedStudentEmails) ? folder.assignedStudentEmails : []),
    ...(Array.isArray(fRecord.enrolledStudents) ? fRecord.enrolledStudents : []),
  ].map((e) => String(e).toLowerCase().trim());

  if (ctx.userEmail && assignedEmails.includes(ctx.userEmail)) return true;

  const assignedIds = (Array.isArray(folder.assignedStudentIds) ? folder.assignedStudentIds : []).map((id) =>
    String(id).trim()
  );
  if (ctx.userId && assignedIds.includes(ctx.userId)) return true;

  const fId = (folder.id || '').toLowerCase().trim();
  const fName = (folder.name || '').toLowerCase().trim();
  const cObjId = (course._id?.toString() || '').toLowerCase().trim();
  const cCustomId = (course.id || '').toLowerCase().trim();
  const cTitle = (course.title || course.name || '').toLowerCase().trim();

  for (const sub of ctx.tokens) {
    if (
      (fId && sub === fId) ||
      (fName && sub === fName) ||
      (cTitle && fName && sub === `${cTitle} - ${fName}`) ||
      (cObjId && fId && sub === `${cObjId}:${fId}`) ||
      (cObjId && fName && sub === `${cObjId}:${fName}`) ||
      (cCustomId && fId && sub === `${cCustomId}:${fId}`) ||
      (cCustomId && fName && sub === `${cCustomId}:${fName}`)
    ) {
      return true;
    }
  }

  return false;
}

export function isMentorAssignedToFolder(
  course: Course & { _id?: ObjectId | string },
  folder: MentorFolder,
  ctx: StudentEnrollmentContext
): boolean {
  if (ctx.role === 'ADMIN') return true;
  if (ctx.role !== 'MENTOR') return false;

  const fRecord = folder as unknown as Record<string, unknown>;
  const mentorEmail = (folder.mentorEmail || '').toLowerCase().trim();
  const mentorId = String(fRecord.mentorId || '').trim();

  if (ctx.userEmail && mentorEmail && mentorEmail === ctx.userEmail) return true;
  if (ctx.userId && mentorId && mentorId === ctx.userId) return true;

  const cRecord = course as unknown as Record<string, unknown>;
  const courseMentorEmail = String(cRecord.assignedMentorEmail || '').toLowerCase().trim();
  const courseMentorId = String(course.mentorId || cRecord.assignedMentorId || '').trim();
  if (ctx.userEmail && courseMentorEmail && courseMentorEmail === ctx.userEmail) return true;
  if (ctx.userId && courseMentorId && courseMentorId === ctx.userId) return true;

  return isStudentAssignedToFolderStrict(course, folder, ctx);
}

export function computeFolderUnlockState(
  course: Course & { _id?: ObjectId | string },
  ctx: StudentEnrollmentContext
): { hasCourseAccess: boolean; unlockedFolderIds: Set<string> } {
  const unlockedFolderIds = new Set<string>();
  if (ctx.role === 'ADMIN') {
    for (const f of course.mentorFolders || []) {
      if (f.id) unlockedFolderIds.add(f.id);
    }
    return { hasCourseAccess: true, unlockedFolderIds };
  }

  if (ctx.role === 'GUEST') {
    return { hasCourseAccess: false, unlockedFolderIds };
  }

  const folders = Array.isArray(course.mentorFolders) ? course.mentorFolders : [];
  if (folders.length > 0) {
    for (const folder of folders) {
      const unlocked =
        ctx.role === 'MENTOR'
          ? isMentorAssignedToFolder(course, folder, ctx)
          : isStudentAssignedToFolderStrict(course, folder, ctx);
      if (unlocked && folder.id) {
        unlockedFolderIds.add(folder.id);
      }
    }

    if (unlockedFolderIds.size > 0) {
      return { hasCourseAccess: true, unlockedFolderIds };
    }

    // Course-level assignment fallback ONLY if student has course-level enrollment
    // and no folder/batch-specific restriction.
    const courseLevelEnrolled = isStudentAssignedToCourseLevel(course, ctx);
    if (courseLevelEnrolled && !ctx.hasBatchRestrictions) {
      for (const f of folders) {
        if (f.id) unlockedFolderIds.add(f.id);
      }
      return { hasCourseAccess: true, unlockedFolderIds };
    }

    return { hasCourseAccess: false, unlockedFolderIds };
  }

  const hasAccess = isStudentAssignedToCourseLevel(course, ctx);
  return { hasCourseAccess: hasAccess, unlockedFolderIds };
}

function stripClassSecrets(cls: CourseClass): CourseClass {
  return {
    id: cls.id,
    title: cls.title,
    duration: cls.duration,
    order: cls.order,
    status: cls.status,
    isLocked: true,
    createdAt: cls.createdAt,
  };
}

export function sanitizeCourseForViewer(
  course: Course & { _id?: ObjectId | string },
  ctx: StudentEnrollmentContext
): Record<string, unknown> {
  const id = course.id || course._id?.toString() || '';

  if (ctx.role === 'ADMIN') {
    return {
      ...course,
      id,
      hasAccess: true,
      mentorFolders: (course.mentorFolders || []).map((f) => ({
        ...f,
        isUnlocked: true,
      })),
    };
  }

  const { hasCourseAccess, unlockedFolderIds } = computeFolderUnlockState(course, ctx);

  const sanitizedFolders = (course.mentorFolders || []).map((folder) => {
    const isUnlocked = unlockedFolderIds.has(folder.id);
    const {
      assignedStudentEmails: _e,
      assignedStudentIds: _i,
      enrolledStudents: _es,
      driveFolderUrl: _du,
      driveFolderId: _di,
      ...safeFolderBase
    } = folder as MentorFolder & Record<string, unknown>;

    return {
      ...safeFolderBase,
      isUnlocked,
      classes: isUnlocked
        ? folder.classes || []
        : (folder.classes || []).map(stripClassSecrets),
    };
  });

  const cRecord = course as Course & Record<string, unknown>;
  const {
    enrolledStudents: _ce,
    assignedStudentEmails: _cae,
    assignedStudentIds: _cai,
    curriculum: _curr,
    ...safeCourseBase
  } = cRecord;

  const rawClasses = Array.isArray(cRecord.classes) ? (cRecord.classes as CourseClass[]) : [];

  return {
    ...safeCourseBase,
    id,
    hasAccess: hasCourseAccess,
    classes: hasCourseAccess ? rawClasses : rawClasses.map(stripClassSecrets),
    mentorFolders: sanitizedFolders,
  };
}

export function extractClassDriveFileId(cls: CourseClass): string {
  if (cls.driveFileId && cls.driveFileId.trim()) return cls.driveFileId.trim();
  const candidates = [cls.videoUrl, cls.driveUrl, cls.streamUrl, cls.previewUrl].filter(Boolean) as string[];
  for (const raw of candidates) {
    const matchD = raw.match(/\/file\/d\/([a-zA-Z0-9_-]{15,100})/);
    if (matchD?.[1]) return matchD[1];
    const matchId = raw.match(/[?&]id=([a-zA-Z0-9_-]{15,100})/);
    if (matchId?.[1]) return matchId[1];
    if (/^[a-zA-Z0-9_-]{20,80}$/.test(raw.trim())) return raw.trim();
  }
  return '';
}

export async function attachCourseStreamTickets(
  sanitized: Record<string, unknown>,
  ctx: StudentEnrollmentContext
): Promise<Record<string, unknown>> {
  if (ctx.role === 'GUEST') return sanitized;
  const uid = ctx.userId || ctx.userEmail;
  if (!uid && !ctx.userEmail) return sanitized;

  const signClasses = async (classes: CourseClass[], unlocked: boolean): Promise<CourseClass[]> => {
    if (!unlocked || !Array.isArray(classes) || classes.length === 0) return classes;
    return Promise.all(
      classes.map(async (cls) => {
        const fid = extractClassDriveFileId(cls);
        if (!fid) return cls;
        const streamToken = await signStreamTicket({
          uid: ctx.userId,
          email: ctx.userEmail,
          fileId: fid,
        });
        return { ...cls, streamToken };
      })
    );
  };

  const hasAccess = Boolean(sanitized.hasAccess);
  const rawClasses = Array.isArray(sanitized.classes) ? (sanitized.classes as CourseClass[]) : [];
  const rawFolders = Array.isArray(sanitized.mentorFolders)
    ? (sanitized.mentorFolders as (MentorFolder & { isUnlocked?: boolean })[])
    : [];

  const [signedClasses, signedFolders] = await Promise.all([
    signClasses(rawClasses, hasAccess),
    Promise.all(
      rawFolders.map(async (folder) => ({
        ...folder,
        classes: await signClasses(folder.classes || [], Boolean(folder.isUnlocked)),
      }))
    ),
  ]);

  return {
    ...sanitized,
    classes: signedClasses,
    mentorFolders: signedFolders,
  };
}

export async function canUserStreamMedia(
  db: Db,
  ctx: StudentEnrollmentContext,
  targetFileId: string | null,
  rawUrl: string | null
): Promise<boolean> {
  if (ctx.role === 'ADMIN') return true;
  if (ctx.role === 'GUEST') return false;

  const cleanFileId = (targetFileId || '').trim();
  const cleanRawUrl = (rawUrl || '').trim();
  if (!cleanFileId && !cleanRawUrl) return false;

  const orConditions: Record<string, unknown>[] = [];
  if (cleanFileId) {
    const escaped = cleanFileId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    orConditions.push(
      { 'mentorFolders.classes.driveFileId': cleanFileId },
      { 'mentorFolders.classes.videoUrl': { $regex: escaped } },
      { 'mentorFolders.classes.driveUrl': { $regex: escaped } },
      { 'mentorFolders.classes.streamUrl': { $regex: escaped } },
      { 'classes.driveFileId': cleanFileId },
      { 'classes.videoUrl': { $regex: escaped } },
      { 'classes.driveUrl': { $regex: escaped } },
      { 'classes.streamUrl': { $regex: escaped } }
    );
  }
  if (cleanRawUrl) {
    orConditions.push(
      { 'mentorFolders.classes.videoUrl': cleanRawUrl },
      { 'mentorFolders.classes.driveUrl': cleanRawUrl },
      { 'classes.videoUrl': cleanRawUrl },
      { 'classes.driveUrl': cleanRawUrl }
    );
  }

  const courses = await db
    .collection<Course>('courses')
    .find(orConditions.length > 0 ? { $or: orConditions } : {})
    .toArray()
    .catch(() => []);

  const classMatchesMedia = (cls: CourseClass): boolean => {
    if (cleanFileId) {
      if (cls.driveFileId && cls.driveFileId.trim() === cleanFileId) return true;
      const urls = [cls.videoUrl, cls.driveUrl, cls.streamUrl, cls.previewUrl].filter(Boolean) as string[];
      if (urls.some((u) => u.includes(cleanFileId))) return true;
    }
    if (cleanRawUrl) {
      const urls = [cls.videoUrl, cls.driveUrl, cls.streamUrl, cls.previewUrl].filter(Boolean) as string[];
      if (urls.some((u) => u === cleanRawUrl)) return true;
    }
    return false;
  };

  for (const course of courses) {
    const { hasCourseAccess, unlockedFolderIds } = computeFolderUnlockState(course, ctx);

    const folders = Array.isArray(course.mentorFolders) ? course.mentorFolders : [];
    for (const folder of folders) {
      if (!unlockedFolderIds.has(folder.id)) continue;
      if ((folder.classes || []).some(classMatchesMedia)) {
        return true;
      }
    }

    if (hasCourseAccess) {
      const courseClasses = Array.isArray((course as unknown as Record<string, unknown>).classes)
        ? ((course as unknown as Record<string, unknown>).classes as CourseClass[])
        : [];
      if (courseClasses.some(classMatchesMedia)) {
        return true;
      }
    }
  }

  return false;
}
