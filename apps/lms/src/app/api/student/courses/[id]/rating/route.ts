import { NextResponse } from 'next/server';
import { getDb, getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Course, SystemSettings } from '@/lib/server/types';
import { ObjectId } from 'mongodb';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: courseId } = await params;
    const authResult = await authenticateRequest(req).catch(() => ({
      authenticated: false,
      user: null,
    }));
    const user = authResult.user;
    const userEmail = (user?.email || '').toLowerCase().trim();

    const db = await getDb();
    const ratingsCol = db.collection('course_ratings');

    // Find student's own rating if authenticated
    const myRating = userEmail
      ? await ratingsCol.findOne({
          courseId: String(courseId),
          studentEmail: userEmail,
        })
      : null;

    // Get overall stats for this course
    const allRatings = await ratingsCol.find({ courseId: String(courseId) }).toArray();
    const count = allRatings.length;
    const avg = count > 0 ? allRatings.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / count : 0;
    const avgTeaching = count > 0 ? allRatings.reduce((sum, r) => sum + (Number(r.teachingRating) || Number(r.rating) || 0), 0) / count : 0;
    const avgResources = count > 0 ? allRatings.reduce((sum, r) => sum + (Number(r.resourcesRating) || Number(r.rating) || 0), 0) / count : 0;
    const avgNotes = count > 0 ? allRatings.reduce((sum, r) => sum + (Number(r.notesRating) || Number(r.rating) || 0), 0) / count : 0;

    return NextResponse.json({
      myRating: myRating
        ? {
            rating: myRating.rating,
            teachingRating: myRating.teachingRating || myRating.rating,
            resourcesRating: myRating.resourcesRating || myRating.rating,
            notesRating: myRating.notesRating || myRating.rating,
            review: myRating.review || '',
            updatedAt: myRating.updatedAt || myRating.createdAt,
          }
        : null,
      averageRating: Number(avg.toFixed(1)),
      averageTeaching: Number(avgTeaching.toFixed(1)),
      averageResources: Number(avgResources.toFixed(1)),
      averageNotes: Number(avgNotes.toFixed(1)),
      totalRatings: count,
      reviews: allRatings.slice(-10).reverse().map((r) => ({
        studentName: r.studentName || 'Student',
        rating: r.rating,
        teachingRating: r.teachingRating || r.rating,
        resourcesRating: r.resourcesRating || r.rating,
        notesRating: r.notesRating || r.rating,
        review: r.review,
        createdAt: r.createdAt,
      })),
    });
  } catch (error: unknown) {
    console.error('Error fetching rating:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: courseId } = await params;
    const authResult = await authenticateRequest(req);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: 'Please log in to rate this course' }, { status: 401 });
    }

    const user = authResult.user;
    const userEmail = (user.email || '').toLowerCase().trim();
    const userId = user.id || user._id?.toString() || '';
    const userName = user.name || 'Student';

    const body = await req.json();
    const teachingRating = Math.min(5, Math.max(1, Number(body.teachingRating) || Number(body.rating) || 5));
    const resourcesRating = Math.min(5, Math.max(1, Number(body.resourcesRating) || Number(body.rating) || 5));
    const notesRating = Math.min(5, Math.max(1, Number(body.notesRating) || Number(body.rating) || 5));
    const calculatedRating = Number(((teachingRating + resourcesRating + notesRating) / 3).toFixed(1));
    const ratingNum = body.rating ? Math.min(5, Math.max(1, Number(body.rating))) : calculatedRating;

    const reviewText = typeof body.review === 'string' ? body.review.trim() : '';
    const folderId = typeof body.folderId === 'string' ? body.folderId.trim() : undefined;

    const db = await getDb();
    const platformSettings = await db.collection<SystemSettings>('system_settings').findOne({});
    if (platformSettings && platformSettings.allowCourseReviews === false) {
      return NextResponse.json(
        { error: 'Course reviews and ratings are currently disabled by the administrator.' },
        { status: 403 }
      );
    }

    const coursesCol = await getCollection<Course>('courses');

    // Try finding course by id or _id
    let course = await coursesCol.findOne({ id: courseId });
    if (!course && ObjectId.isValid(courseId)) {
      try {
        course = await coursesCol.findOne({ _id: new ObjectId(courseId) as unknown as Course['_id'] });
      } catch {
        // ignore
      }
    }
    if (!course) {
      course = await coursesCol.findOne({ title: { $regex: new RegExp(`^${courseId}$`, 'i') } });
    }

    const courseTitle = course?.title || course?.name || 'Course';
    const cId = course?.id || course?._id?.toString() || courseId;

    // Detect assigned mentor for this course/folder
    let mentorEmail = '';
    let mentorName = '';
    let mentorId = '';

    const courseRecord = course as unknown as Record<string, unknown> | null;
    const mentorFolders = Array.isArray(course?.mentorFolders) ? (course.mentorFolders as unknown as Array<Record<string, unknown>>) : [];

    if (folderId && mentorFolders.length > 0) {
      const folder = mentorFolders.find((f) => f.id === folderId);
      if (folder) {
        mentorEmail = String(folder.mentorEmail || '').toLowerCase().trim();
        mentorName = String(folder.mentorName || '').trim();
        mentorId = String(folder.mentorId || '');
      }
    }

    if (!mentorEmail && courseRecord) {
      mentorEmail = String(
        courseRecord.assignedMentorEmail ||
        courseRecord.instructorEmail ||
        ''
      ).toLowerCase().trim();
      mentorName = String(
        courseRecord.assignedMentorName ||
        courseRecord.instructor ||
        ''
      ).trim();
      mentorId = String(courseRecord.assignedMentorId || courseRecord.mentorId || '');
    }

    const ratingsCol = db.collection('course_ratings');
    const now = Date.now();

    // Upsert student's rating with multidimensional evaluation
    await ratingsCol.updateOne(
      {
        courseId: String(cId),
        studentEmail: userEmail,
        ...(folderId ? { folderId } : {}),
      },
      {
        $set: {
          courseId: String(cId),
          folderId: folderId || null,
          courseTitle,
          mentorEmail: mentorEmail || null,
          mentorName: mentorName || null,
          mentorId: mentorId || null,
          studentId: userId,
          studentEmail: userEmail,
          studentName: userName,
          rating: ratingNum,
          teachingRating,
          resourcesRating,
          notesRating,
          review: reviewText,
          updatedAt: now,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      { upsert: true }
    );

    // Calculate updated average for this course
    const allCourseRatings = await ratingsCol.find({ courseId: String(cId) }).toArray();
    const courseRatingsCount = allCourseRatings.length;
    const avgCourseRating = courseRatingsCount > 0
      ? Number((allCourseRatings.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / courseRatingsCount).toFixed(1))
      : 0;

    // Update the course in MongoDB
    if (course) {
      const updateDoc: Record<string, unknown> = {
        rating: avgCourseRating,
        ratingsCount: courseRatingsCount,
      };

      if (folderId && Array.isArray(course.mentorFolders)) {
        const folderRatings = allCourseRatings.filter((r) => r.folderId === folderId);
        const folderAvg = folderRatings.length > 0
          ? Number((folderRatings.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / folderRatings.length).toFixed(1))
          : avgCourseRating;

        const currentFolders = course.mentorFolders as unknown as Array<Record<string, unknown>>;
        const updatedFolders = currentFolders.map((f) => {
          if (f.id === folderId) {
            return { ...f, rating: folderAvg, ratingsCount: folderRatings.length };
          }
          return f;
        });
        updateDoc.mentorFolders = updatedFolders;
      }

      await coursesCol.updateOne(
        { _id: course._id },
        { $set: updateDoc }
      );
    }

    // If mentor is known, recalculate mentor's overall rating across all their assigned courses
    if (mentorEmail || mentorId) {
      const mentorQuery: Record<string, unknown> = {
        $or: [
          ...(mentorEmail ? [{ mentorEmail }] : []),
          ...(mentorId ? [{ mentorId }] : []),
        ],
      };
      const allMentorRatings = await ratingsCol.find(mentorQuery).toArray();
      const mentorRatingsCount = allMentorRatings.length;
      const avgMentorRating = mentorRatingsCount > 0
        ? Number((allMentorRatings.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / mentorRatingsCount).toFixed(1))
        : 0;
      const avgMentorTeaching = mentorRatingsCount > 0
        ? Number((allMentorRatings.reduce((sum, r) => sum + (Number(r.teachingRating) || Number(r.rating) || 0), 0) / mentorRatingsCount).toFixed(1))
        : 0;
      const avgMentorResources = mentorRatingsCount > 0
        ? Number((allMentorRatings.reduce((sum, r) => sum + (Number(r.resourcesRating) || Number(r.rating) || 0), 0) / mentorRatingsCount).toFixed(1))
        : 0;
      const avgMentorNotes = mentorRatingsCount > 0
        ? Number((allMentorRatings.reduce((sum, r) => sum + (Number(r.notesRating) || Number(r.rating) || 0), 0) / mentorRatingsCount).toFixed(1))
        : 0;

      // Update mentor profile
      await db.collection('mentor_profiles').updateOne(
        {
          $or: [
            ...(mentorEmail ? [{ mentorEmail }, { email: mentorEmail }, { contactEmail: mentorEmail }] : []),
            ...(mentorId ? [{ userId: mentorId }] : []),
          ],
        },
        {
          $set: {
            rating: avgMentorRating,
            teachingRating: avgMentorTeaching,
            resourcesRating: avgMentorResources,
            notesRating: avgMentorNotes,
            ratingsCount: mentorRatingsCount,
            updatedAt: now,
          },
        }
      );

      // Update user doc if exists
      if (mentorEmail) {
        await db.collection('users').updateOne(
          { email: mentorEmail },
          { 
            $set: { 
              rating: avgMentorRating, 
              teachingRating: avgMentorTeaching,
              resourcesRating: avgMentorResources,
              notesRating: avgMentorNotes,
              ratingsCount: mentorRatingsCount 
            } 
          }
        );
      }
    }

    return NextResponse.json({
      success: true,
      rating: ratingNum,
      teachingRating,
      resourcesRating,
      notesRating,
      review: reviewText,
      averageRating: avgCourseRating,
      totalRatings: courseRatingsCount,
    });
  } catch (error: unknown) {
    console.error('Error submitting rating:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
