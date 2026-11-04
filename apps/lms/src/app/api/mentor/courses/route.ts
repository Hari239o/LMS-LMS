import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Course } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString() || '';
    const userEmail = (user.email || '').toLowerCase().trim();
    const userName = (user.name || '').toLowerCase().trim();

    const db = await (await import('@/lib/server/db')).getDb();
    const coursesCol = await getCollection<Course>('courses');

    const [courses, mentorProfile, userDoc] = await Promise.all([
      coursesCol.find({}).sort({ createdAt: -1 }).toArray(),
      db.collection('mentor_profiles').findOne(
        userEmail ? { $or: [{ mentorEmail: userEmail }, { contactEmail: userEmail }, { email: userEmail }, { userId }] } : {}
      ).catch(() => null),
      db.collection('users').findOne(
        userEmail ? { $or: [{ email: userEmail }, { _id: userId ? { $in: [userId] } : undefined }] } : {}
      ).catch(() => null)
    ]);

    const mentorIdentifiers = new Set<string>();
    if (userEmail) mentorIdentifiers.add(userEmail);
    if (userName) mentorIdentifiers.add(userName);
    if (userId) mentorIdentifiers.add(userId);
    if (mentorProfile?.displayName) mentorIdentifiers.add((mentorProfile.displayName as string).toLowerCase().trim());
    if (mentorProfile?.contactEmail) mentorIdentifiers.add((mentorProfile.contactEmail as string).toLowerCase().trim());
    if (userDoc?.name) mentorIdentifiers.add((userDoc.name as string).toLowerCase().trim());

    const rawTokens: string[] = [
      ...(Array.isArray(userDoc?.assignedCourses) ? userDoc.assignedCourses : []),
      ...(Array.isArray(mentorProfile?.assignedCourses) ? mentorProfile.assignedCourses : []),
      ...(mentorProfile?.assignedCourse ? [mentorProfile.assignedCourse as string] : []),
      ...(mentorProfile?.courseId ? [mentorProfile.courseId as string] : []),
    ];
    const assignedTokens = new Set<string>(rawTokens.map((t) => (t || '').toLowerCase().trim()).filter(Boolean));

    // Mentor individual access: only return sub-courses and courses strictly assigned to this mentor
    const mentorCourseList: Array<{
      id: string;
      courseId: string;
      folderId?: string;
      title: string;
      subCourseName?: string;
      parentCourseTitle: string;
      category: string;
      status: string;
      students: number;
      price?: number;
      thumbnail?: string;
      classesCount: number;
      lastUpdated: string;
      rating?: number;
      ratingsCount?: number;
    }> = [];

    // Query real-time student ratings from course_ratings collection
    const allRatings = await db.collection('course_ratings').find({}).toArray().catch(() => []);
    const ratingsByCourseId: Record<string, { sum: number; count: number }> = {};
    const ratingsByFolderId: Record<string, { sum: number; count: number }> = {};
    const ratingsByTitle: Record<string, { sum: number; count: number }> = {};

    allRatings.forEach((r) => {
      const val = Number(r.rating) || 0;
      if (r.courseId) {
        if (!ratingsByCourseId[r.courseId]) ratingsByCourseId[r.courseId] = { sum: 0, count: 0 };
        ratingsByCourseId[r.courseId].sum += val;
        ratingsByCourseId[r.courseId].count += 1;
      }
      if (r.folderId) {
        if (!ratingsByFolderId[r.folderId]) ratingsByFolderId[r.folderId] = { sum: 0, count: 0 };
        ratingsByFolderId[r.folderId].sum += val;
        ratingsByFolderId[r.folderId].count += 1;
      }
      if (r.courseTitle) {
        const titleKey = String(r.courseTitle).toLowerCase().trim();
        if (!ratingsByTitle[titleKey]) ratingsByTitle[titleKey] = { sum: 0, count: 0 };
        ratingsByTitle[titleKey].sum += val;
        ratingsByTitle[titleKey].count += 1;
      }
    });

    courses.forEach((course) => {
      const cId = course.id || course._id?.toString() || '';
      const parentTitle = course.title || course.name || 'Course Track';
      const parentTitleLower = parentTitle.toLowerCase().trim();
      const cCategory = course.category || 'Software Development';
      const cInstructorLower = (course.instructor || '').toLowerCase().trim();
      const cAssignedMentorNameLower = ((course as unknown as { assignedMentorName?: string }).assignedMentorName || '').toLowerCase().trim();
      const cAssignedMentorEmailLower = ((course as unknown as { assignedMentorEmail?: string }).assignedMentorEmail || '').toLowerCase().trim();
      const cAssignedMentorId = ((course as unknown as { assignedMentorId?: string }).assignedMentorId || course.mentorId || '').trim();

      const isCourseDirectMatch =
        (cAssignedMentorEmailLower && cAssignedMentorEmailLower === userEmail) ||
        (cAssignedMentorId && cAssignedMentorId === userId) ||
        (cAssignedMentorNameLower && mentorIdentifiers.has(cAssignedMentorNameLower)) ||
        (cInstructorLower && mentorIdentifiers.has(cInstructorLower)) ||
        assignedTokens.has(cId.toLowerCase()) ||
        assignedTokens.has(parentTitleLower);

      const folders = Array.isArray(course.mentorFolders) ? course.mentorFolders : [];
      let matchedAnyFolder = false;

      folders.forEach((folder) => {
        const fMentorEmail = (folder.mentorEmail || '').toLowerCase().trim();
        const fMentorName = (folder.mentorName || '').toLowerCase().trim();
        const fMentorId = (folder as { mentorId?: string }).mentorId || folder.id || '';
        const fNameLower = (folder.name || '').toLowerCase().trim();
        const comboTitleLower = `${parentTitleLower} - ${fNameLower}`;

        const isAssigned =
          (fMentorEmail && fMentorEmail === userEmail) ||
          (fMentorName && mentorIdentifiers.has(fMentorName)) ||
          (fMentorId && fMentorId === userId) ||
          assignedTokens.has(folder.id.toLowerCase()) ||
          assignedTokens.has(fNameLower) ||
          assignedTokens.has(comboTitleLower) ||
          (isCourseDirectMatch && (!fMentorEmail || fMentorEmail === userEmail) && (!fMentorName || mentorIdentifiers.has(fMentorName) || fMentorName === 'assigned mentor'));

        if (isAssigned) {
          matchedAnyFolder = true;

          const folderRatingObj = folder.id ? ratingsByFolderId[folder.id] : null;
          const courseRatingObj = ratingsByCourseId[cId] || ratingsByTitle[parentTitleLower];
          const resolvedFolderRating = folderRatingObj && folderRatingObj.count > 0
            ? Number((folderRatingObj.sum / folderRatingObj.count).toFixed(1))
            : (courseRatingObj && courseRatingObj.count > 0 
                ? Number((courseRatingObj.sum / courseRatingObj.count).toFixed(1)) 
                : ((folder as any).rating || course.rating || 0));
          const resolvedFolderRatingsCount = folderRatingObj?.count || courseRatingObj?.count || (folder as any).ratingsCount || (course as any).ratingsCount || 0;

          mentorCourseList.push({
            id: `${cId}?folderId=${encodeURIComponent(folder.id)}`,
            courseId: cId || '',
            folderId: folder.id,
            title: `${parentTitle}: ${folder.name}`,
            subCourseName: folder.name,
            parentCourseTitle: parentTitle,
            category: folder.category || cCategory,
            status: course.status || 'Published',
            students: folder.assignedStudentEmails?.length || folder.assignedStudentIds?.length || 0,
            price: folder.price,
            thumbnail: folder.thumbnail || course.thumbnail,
            classesCount: folder.classes?.length || 0,
            lastUpdated: folder.createdAt ? new Date(folder.createdAt).toLocaleDateString() : 'Recently',
            rating: resolvedFolderRating,
            ratingsCount: resolvedFolderRatingsCount,
          });
        }
      });

      if (!matchedAnyFolder && isCourseDirectMatch) {
        const courseRatingObj = ratingsByCourseId[cId] || ratingsByTitle[parentTitleLower];
        const resolvedCourseRating = courseRatingObj && courseRatingObj.count > 0
          ? Number((courseRatingObj.sum / courseRatingObj.count).toFixed(1))
          : (typeof course.rating === 'number' ? course.rating : 0);
        const resolvedCourseRatingsCount = courseRatingObj?.count || (course as any).ratingsCount || 0;

        mentorCourseList.push({
          id: cId,
          courseId: cId,
          title: parentTitle,
          parentCourseTitle: parentTitle,
          category: cCategory,
          status: course.status || 'Published',
          students: course.enrolledCount || course.enrolledStudents?.length || 0,
          price: course.price,
          thumbnail: course.thumbnail,
          classesCount: (course.curriculum || []).length,
          lastUpdated: course.updatedAt ? new Date(course.updatedAt).toLocaleDateString() : 'Recently',
          rating: resolvedCourseRating,
          ratingsCount: resolvedCourseRatingsCount,
        });
      }
    });

    return NextResponse.json(mentorCourseList);
  } catch (error: unknown) {
    console.error('Error fetching mentor courses:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const body = await req.json();
    const { title, name, description, code, thumbnail } = body;

    const courseTitle = title || name;
    if (!courseTitle) {
      return NextResponse.json({ error: 'Course title is required' }, { status: 400 });
    }

    const coursesCol = await getCollection<Course>('courses');
    const now = Date.now();

    const courseDoc: Course = {
      title: courseTitle.trim(),
      code: code || `CRS-${Math.floor(100 + Math.random() * 900)}`,
      instructor: user.name || 'Mentor',
      description: description || 'Practical hands-on curriculum with mentor guidance.',
      thumbnail: thumbnail || null,
      mentorId: user.id || user._id?.toString(),
      enrolledCount: 0,
      status: 'Active',
      createdAt: now,
      updatedAt: now,
    };

    const res = await coursesCol.insertOne(courseDoc);
    const id = res.insertedId.toString();

    return NextResponse.json({
      ...courseDoc,
      id,
    });
  } catch (error: unknown) {
    console.error('Error creating mentor course:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
