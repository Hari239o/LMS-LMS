import { NextResponse } from 'next/server';
import { getCollection, getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { BatchExamRecord } from '@/app/api/admin/exams/batch-exams/route';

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

    const roleUpper = String(authResult.user.role || '').toUpperCase();
    const isAdmin = roleUpper.includes('ADMIN');
    const mentorEmail = (authResult.user.email || '').toLowerCase().trim();
    const mentorName = (authResult.user.name || '').trim();

    const batchExamsCol = await getCollection<BatchExamRecord>('batch_exams');
    const allBatches = await batchExamsCol.find({}).sort({ updatedAt: -1 }).toArray();

    if (isAdmin) {
      return NextResponse.json(allBatches);
    }

    const db = await getDb();
    const [mentorProfile, userDoc] = await Promise.all([
      mentorEmail
        ? db.collection('mentor_profiles')
            .findOne({ $or: [{ mentorEmail }, { contactEmail: mentorEmail }, { email: mentorEmail }] })
            .catch(() => null)
        : Promise.resolve(null),
      mentorEmail
        ? db.collection('users').findOne({ email: mentorEmail }).catch(() => null)
        : Promise.resolve(null),
    ]);

    const rawAssigned = [
      ...(Array.isArray(userDoc?.assignedCourses) ? userDoc.assignedCourses : []),
      ...(Array.isArray(mentorProfile?.assignedCourses) ? mentorProfile.assignedCourses : []),
      ...(mentorProfile?.assignedCourse ? [mentorProfile.assignedCourse as string] : []),
      ...(mentorProfile?.courseId ? [mentorProfile.courseId as string] : []),
    ];
    const assignedTokens = new Set<string>(rawAssigned.map((t) => (t || '').toLowerCase().trim()).filter(Boolean));

    // Scoped mentor isolation: strictly return batches assigned to this mentor
    const mentorBatches = allBatches.filter((b) => {
      if (b.mentorEmail && mentorEmail && b.mentorEmail.toLowerCase() === mentorEmail) return true;
      if (mentorName && b.mentorName && b.mentorName.toLowerCase().includes(mentorName.toLowerCase())) return true;
      if (assignedTokens.has((b.courseId || '').toLowerCase())) return true;
      if (assignedTokens.has((b.courseTitle || '').toLowerCase())) return true;
      if (assignedTokens.has((b.folderId || '').toLowerCase())) return true;
      if (assignedTokens.has((b.batchName || '').toLowerCase())) return true;
      return false;
    });

    return NextResponse.json(mentorBatches);
  } catch (error: any) {
    console.error('Error in mentor batch exams GET:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
