import { NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';
import { getDb } from '@/lib/server/db';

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
    const isAdmin = ['ROLE_ADMIN', 'ADMIN'].includes(String(user.role || '').toUpperCase());

    const db = await getDb();

    // 1. Find all courses assigned to this mentor
    const courses = await db.collection('courses').find({}).toArray().catch(() => []);
    const mentorCourseIds = new Set<string>();
    const mentorCourseTitles = new Set<string>();

    courses.forEach((c) => {
      const cRecord = c as unknown as Record<string, unknown>;
      const cId = String(cRecord.id || cRecord._id || '');
      const cTitle = String(cRecord.title || cRecord.name || '').trim();
      const instructorLower = String(cRecord.instructor || '').toLowerCase().trim();
      const assignedEmailLower = String(cRecord.assignedMentorEmail || '').toLowerCase().trim();
      const assignedNameLower = String(cRecord.assignedMentorName || '').toLowerCase().trim();
      const assignedId = String(cRecord.assignedMentorId || cRecord.mentorId || '').trim();

      const isDirectMatch =
        (assignedEmailLower && assignedEmailLower === userEmail) ||
        (assignedId && assignedId === userId) ||
        (instructorLower && (instructorLower === userEmail || instructorLower === userName)) ||
        (assignedNameLower && assignedNameLower === userName);

      if (isDirectMatch) {
        if (cId) mentorCourseIds.add(cId);
        if (cTitle) mentorCourseTitles.add(cTitle.toLowerCase());
      }

      // Check mentor folders
      if (Array.isArray(cRecord.mentorFolders)) {
        const folders = cRecord.mentorFolders as unknown as Array<Record<string, unknown>>;
        folders.forEach((f) => {
          const fEmail = String(f.mentorEmail || '').toLowerCase().trim();
          const fName = String(f.mentorName || '').toLowerCase().trim();
          const fId = String(f.mentorId || f.id || '');
          if (fEmail === userEmail || (fName && fName === userName) || fId === userId) {
            if (cId) mentorCourseIds.add(cId);
            if (f.id) mentorCourseIds.add(String(f.id));
            if (cTitle) mentorCourseTitles.add(cTitle.toLowerCase());
          }
        });
      }
    });

    // 2. Query reviews from course_ratings collection
    let query: Record<string, unknown> = {};

    if (!isAdmin) {
      const orClauses: Array<Record<string, unknown>> = [];
      if (userEmail) orClauses.push({ mentorEmail: userEmail });
      if (userId) orClauses.push({ mentorId: userId });
      if (mentorCourseIds.size > 0) {
        orClauses.push({ courseId: { $in: Array.from(mentorCourseIds) } });
      }
      if (orClauses.length > 0) {
        query = { $or: orClauses };
      }
    }

    const rawReviews = await db.collection('course_ratings')
      .find(query)
      .sort({ createdAt: -1 })
      .toArray()
      .catch(() => []);

    // If non-admin has 0 direct reviews but assigned courses exist, also try matching by course title
    let reviewsList = rawReviews;
    if (reviewsList.length === 0 && !isAdmin && mentorCourseTitles.size > 0) {
      const byTitle = await db.collection('course_ratings').find({
        courseTitle: { $in: Array.from(mentorCourseTitles).map(t => new RegExp(`^${t}$`, 'i')) }
      }).sort({ createdAt: -1 }).toArray().catch(() => []);
      if (byTitle.length > 0) {
        reviewsList = byTitle;
      }
    }

    // If still 0 and user is admin or mentor with no assigned reviews, query all platform reviews so they can see platform reviews
    if (reviewsList.length === 0 && (isAdmin || mentorCourseIds.size === 0)) {
      reviewsList = await db.collection('course_ratings').find({}).sort({ createdAt: -1 }).toArray().catch(() => []);
    }

    const totalReviews = reviewsList.length;

    // 3. Compute Multidimensional Ratings
    let sumOverall = 0;
    let sumTeaching = 0;
    let sumResources = 0;
    let sumNotes = 0;

    const starCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    const courseMap: Record<string, { count: number; totalRating: number }> = {};

    reviewsList.forEach((r) => {
      const overall = Number(r.rating) || 5;
      const teaching = Number(r.teachingRating) || overall;
      const resources = Number(r.resourcesRating) || overall;
      const notes = Number(r.notesRating) || overall;

      sumOverall += overall;
      sumTeaching += teaching;
      sumResources += resources;
      sumNotes += notes;

      const roundedStar = Math.min(5, Math.max(1, Math.round(overall))) as 1 | 2 | 3 | 4 | 5;
      starCounts[roundedStar] = (starCounts[roundedStar] || 0) + 1;

      const cTitle = r.courseTitle || 'General Course';
      if (!courseMap[cTitle]) {
        courseMap[cTitle] = { count: 0, totalRating: 0 };
      }
      courseMap[cTitle].count += 1;
      courseMap[cTitle].totalRating += overall;
    });

    const avgOverallRating = totalReviews > 0 ? Number((sumOverall / totalReviews).toFixed(1)) : 0.0;
    const avgTeachingRating = totalReviews > 0 ? Number((sumTeaching / totalReviews).toFixed(1)) : 0.0;
    const avgResourcesRating = totalReviews > 0 ? Number((sumResources / totalReviews).toFixed(1)) : 0.0;
    const avgNotesRating = totalReviews > 0 ? Number((sumNotes / totalReviews).toFixed(1)) : 0.0;

    const ratingDistribution = [5, 4, 3, 2, 1].map((stars) => {
      const count = starCounts[stars as 1 | 2 | 3 | 4 | 5] || 0;
      const percentage = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
      return { stars, count, percentage };
    });

    const courseBreakdown = Object.entries(courseMap).map(([title, stats]) => ({
      title,
      reviewsCount: stats.count,
      avgRating: Number((stats.totalRating / stats.count).toFixed(1)),
    }));

    // Dynamic Pedagogical / Teaching Improvement Recommendations based on actual data
    const recommendations: Array<{
      category: string;
      score: number;
      status: 'excellent' | 'good' | 'needs_improvement';
      title: string;
      actionTip: string;
    }> = [];

    if (totalReviews > 0) {
      // Teaching Dimension Recommendation
      if (avgTeachingRating >= 4.5) {
        recommendations.push({
          category: 'Class Teaching Quality',
          score: avgTeachingRating,
          status: 'excellent',
          title: 'Masterful Concept Delivery',
          actionTip: 'Students report high clarity and enthusiasm. Maintain live interactive checkpoints and real-time coding demos.',
        });
      } else if (avgTeachingRating >= 3.8) {
        recommendations.push({
          category: 'Class Teaching Quality',
          score: avgTeachingRating,
          status: 'good',
          title: 'Solid Teaching Foundation',
          actionTip: 'Incorporate 5-minute mid-class Q&A pauses to confirm all students are following before advancing to advanced topics.',
        });
      } else {
        recommendations.push({
          category: 'Class Teaching Quality',
          score: avgTeachingRating,
          status: 'needs_improvement',
          title: 'Needs Pacing Adjustment',
          actionTip: 'Break complex architectures into bite-sized analogies and verify student comprehension before moving to the next section.',
        });
      }

      // Resources Dimension Recommendation
      if (avgResourcesRating >= 4.5) {
        recommendations.push({
          category: 'Resources Provided',
          score: avgResourcesRating,
          status: 'excellent',
          title: 'Comprehensive Learning Kits',
          actionTip: 'Students appreciate the downloadable materials, slides, and links. Continue attaching GitHub repos and reference PDFs.',
        });
      } else {
        recommendations.push({
          category: 'Resources Provided',
          score: avgResourcesRating,
          status: 'needs_improvement',
          title: 'Expand Resource Library',
          actionTip: 'Students requested more downloadable starter code, PPT slides, and official reference docs alongside class recordings.',
        });
      }

      // Notes Dimension Recommendation
      if (avgNotesRating >= 4.5) {
        recommendations.push({
          category: 'Notes & Code Quality',
          score: avgNotesRating,
          status: 'excellent',
          title: 'Clear Revision Notes',
          actionTip: 'Your code comments and lecture summaries allow students to quickly review syntax and build confidence.',
        });
      } else {
        recommendations.push({
          category: 'Notes & Code Quality',
          score: avgNotesRating,
          status: 'good',
          title: 'Enhance Revision Summaries',
          actionTip: 'Upload structured markdown cheat-sheets and syntax summaries within 24 hours of each live lecture.',
        });
      }
    }

    // Mapped Reviews Array
    const mappedReviews = reviewsList.map((r) => {
      const overall = Number(r.rating) || 5;
      return {
        id: r._id ? r._id.toString() : String(r.id || Math.random()),
        studentName: r.studentName || 'Student Learner',
        studentEmail: r.studentEmail || '',
        courseTitle: r.courseTitle || 'Assigned Course',
        courseId: r.courseId || '',
        folderId: r.folderId || null,
        rating: overall,
        teachingRating: Number(r.teachingRating) || overall,
        resourcesRating: Number(r.resourcesRating) || overall,
        notesRating: Number(r.notesRating) || overall,
        review: r.review || 'No written comment left.',
        createdAt: r.createdAt || r.updatedAt || Date.now(),
      };
    });

    return NextResponse.json({
      avgSessionRating: avgOverallRating,
      avgOverallRating,
      avgTeachingRating,
      avgResourcesRating,
      avgNotesRating,
      reviewsCount: totalReviews,
      totalReviews,
      ratingDistribution,
      courseBreakdown,
      recommendations,
      reviews: mappedReviews,
    });
  } catch (error: unknown) {
    console.error('Error fetching mentor analytics:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
