import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Document, Filter, WithId, ObjectId } from 'mongodb';

export interface ExtendedLiveClassDoc extends Document {
  id?: string;
  title: string;
  courseId?: string | null;
  courseTitle?: string;
  mentorId?: string;
  mentorName?: string;
  mentorEmail?: string;
  scheduledDate: string;
  scheduledTime: string;
  durationMinutes?: number;
  meetingLink?: string;
  meetingId?: string;
  passcode?: string;
  batch?: string;
  recordSession?: boolean;
  status?: string;
  createdAt?: number;
  updatedAt?: number;
}

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString() || '';
    const userEmail = (user.email || '').toLowerCase().trim();

    const db = await getDb();
    const queryFilter: Filter<Document> = {
      $or: [
        ...(userId ? [{ mentorId: userId }] : []),
        ...(userEmail ? [{ mentorEmail: userEmail }] : []),
        { mentorId: { $exists: false } },
      ],
    };

    const [liveList, mentorLiveList] = await Promise.all([
      db.collection<ExtendedLiveClassDoc>('live_classes').find(queryFilter).sort({ createdAt: -1 }).toArray().catch(() => []),
      db.collection<ExtendedLiveClassDoc>('mentor_live_classes').find(queryFilter).sort({ createdAt: -1 }).toArray().catch(() => []),
    ]);

    // Consolidate unique classes by content signature (course + title + date + time)
    const seenSignatures = new Set<string>();
    const normalized: Array<ExtendedLiveClassDoc & { id: string }> = [];

    [...liveList, ...mentorLiveList].forEach((item: WithId<ExtendedLiveClassDoc>) => {
      const docId = item.id || item._id?.toString() || '';
      const normTitle = (item.title || '').trim().toLowerCase();
      const normDate = (item.scheduledDate || '').trim().toLowerCase();
      const normTime = (item.scheduledTime || '').trim().toLowerCase();
      const normCourse = (item.courseTitle || item.courseId || '').trim().toLowerCase();
      const signature = `${normCourse}__${normTitle}__${normDate}__${normTime}`;

      if (!seenSignatures.has(signature)) {
        seenSignatures.add(signature);
        normalized.push({
          ...item,
          id: docId || signature,
        });
      }
    });

    normalized.sort((a, b) => {
      const timeA = new Date(`${a.scheduledDate} ${a.scheduledTime || '00:00'}`).getTime() || a.createdAt || 0;
      const timeB = new Date(`${b.scheduledDate} ${b.scheduledTime || '00:00'}`).getTime() || b.createdAt || 0;
      return timeA - timeB;
    });

    return NextResponse.json(normalized);
  } catch (error: unknown) {
    console.error('Error fetching live classes:', error);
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
    const {
      title,
      courseId,
      courseTitle,
      scheduledDate,
      scheduledTime,
      durationMinutes,
      meetingLink,
      meetingId,
      passcode,
      batch,
      recordSession,
    } = body;

    if (!title || !scheduledDate) {
      return NextResponse.json({ error: 'Title and scheduledDate are required' }, { status: 400 });
    }

    const now = Date.now();
    const resolvedMeetingId = meetingId ? String(meetingId).trim() : '';
    const resolvedPasscode = passcode ? String(passcode).trim() : '';
    const resolvedMeetingLink = meetingLink && typeof meetingLink === 'string' ? meetingLink.trim() : '';

    const newClass: ExtendedLiveClassDoc = {
      title: title.trim(),
      courseId: courseId || null,
      courseTitle: courseTitle || 'Enrolled Course',
      mentorId: user.id || user._id?.toString(),
      mentorName: user.name || 'Assigned Mentor',
      mentorEmail: (user.email || '').toLowerCase().trim(),
      scheduledDate,
      scheduledTime: scheduledTime || '10:00 AM',
      durationMinutes: durationMinutes ? Number(durationMinutes) : 60,
      meetingLink: resolvedMeetingLink,
      meetingId: resolvedMeetingId,
      passcode: resolvedPasscode,
      batch: batch || 'All Batches',
      recordSession: recordSession !== false,
      status: 'SCHEDULED',
      createdAt: now,
      updatedAt: now,
    };

    const sharedId = new ObjectId();
    const docToInsert = {
      _id: sharedId,
      id: sharedId.toString(),
      ...newClass,
    };

    const db = await getDb();
    await Promise.all([
      db.collection('live_classes').insertOne({ ...docToInsert }),
      db.collection('mentor_live_classes').insertOne({ ...docToInsert }),
    ]);

    const createdId = sharedId.toString();

    // Broadcast notifications to students and admin
    await db.collection('notifications').insertMany([
      {
        title: `Live Class Scheduled: ${newClass.title}`,
        message: `Mentor ${newClass.mentorName} scheduled a live class for ${newClass.courseTitle} on ${newClass.scheduledDate} at ${newClass.scheduledTime}.`,
        type: 'LIVE_CLASS_SCHEDULED',
        targetRole: 'STUDENT',
        courseId: newClass.courseId,
        courseTitle: newClass.courseTitle,
        meetingLink: newClass.meetingLink,
        meetingId: newClass.meetingId,
        passcode: newClass.passcode,
        scheduledDate: newClass.scheduledDate,
        scheduledTime: newClass.scheduledTime,
        mentorId: newClass.mentorId,
        mentorName: newClass.mentorName,
        createdAt: now,
        read: false,
      },
      {
        title: `Mentor Scheduled Live Class: ${newClass.title}`,
        message: `Mentor ${newClass.mentorName} (${newClass.mentorEmail}) scheduled a live session for ${newClass.courseTitle} on ${newClass.scheduledDate} at ${newClass.scheduledTime}.`,
        type: 'LIVE_CLASS_SCHEDULED_ADMIN',
        targetRole: 'ADMIN',
        courseId: newClass.courseId,
        courseTitle: newClass.courseTitle,
        meetingLink: newClass.meetingLink,
        meetingId: newClass.meetingId,
        passcode: newClass.passcode,
        scheduledDate: newClass.scheduledDate,
        scheduledTime: newClass.scheduledTime,
        mentorId: newClass.mentorId,
        mentorName: newClass.mentorName,
        createdAt: now,
        read: false,
      },
    ]).catch(() => {});

    return NextResponse.json({
      ...newClass,
      id: createdId,
      _id: createdId,
    });
  } catch (error: unknown) {
    console.error('Error scheduling live class:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
