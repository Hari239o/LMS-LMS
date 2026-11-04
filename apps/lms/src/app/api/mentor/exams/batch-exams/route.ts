import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { extractTokenFromRequest, verifyToken } from '@/lib/server/auth';
import { BatchExamRecord } from '@/app/api/admin/exams/batch-exams/route';

export async function GET(req: Request) {
  try {
    const token = extractTokenFromRequest(req);
    let mentorEmail = '';
    let mentorName = '';
    if (token) {
      const payload = verifyToken(token);
      if (payload?.email) {
        mentorEmail = payload.email.toLowerCase();
        mentorName = payload.name || '';
      }
    }

    const batchExamsCol = await getCollection<BatchExamRecord>('batch_exams');
    const allBatches = await batchExamsCol.find({}).sort({ updatedAt: -1 }).toArray();

    const db = await (await import('@/lib/server/db')).getDb();
    const [mentorProfile, userDoc] = await Promise.all([
      db.collection('mentor_profiles').findOne(
        mentorEmail ? { $or: [{ mentorEmail }, { contactEmail: mentorEmail }, { email: mentorEmail }] } : {}
      ).catch(() => null),
      db.collection('users').findOne(
        mentorEmail ? { email: mentorEmail } : {}
      ).catch(() => null),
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
      if (!mentorEmail && !mentorName) return true;
      if (b.mentorEmail && b.mentorEmail.toLowerCase() === mentorEmail) return true;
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
