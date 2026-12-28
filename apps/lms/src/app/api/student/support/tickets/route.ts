import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Filter, Document, ObjectId } from 'mongodb';

export const dynamic = 'force-dynamic';

function buildStudentMatchFilter(user: NonNullable<Awaited<ReturnType<typeof authenticateRequest>>['user']>): Filter<Document> {
  if (user.role === 'ROLE_ADMIN' || user.role === 'ADMIN') {
    return {};
  }

  const orConditions: Filter<Document>[] = [];
  const possibleIds = Array.from(
    new Set(
      [
        user.id,
        user._id ? String(user._id) : '',
        (user as { studentIdNumber?: string }).studentIdNumber,
      ]
        .map((v) => (v || '').trim())
        .filter(Boolean)
    )
  );

  if (possibleIds.length > 0) {
    orConditions.push({ studentId: { $in: possibleIds } });
  }

  const emailLower = (user.email || '').toLowerCase().trim();
  if (emailLower) {
    orConditions.push({ studentEmail: emailLower });
    orConditions.push({ email: emailLower });
  }

  return orConditions.length > 0 ? { $or: orConditions } : { _id: new ObjectId('000000000000000000000000') };
}

function normalizeStatus(raw: unknown): string {
  const s = String(raw || 'Open').trim();
  const upper = s.toUpperCase();
  if (upper === 'RESOLVED' || upper === 'SOLVED') return 'Resolved';
  if (upper === 'IN_PROGRESS' || upper === 'IN PROGRESS') return 'In Progress';
  if (upper === 'WAITING') return 'Waiting';
  if (upper === 'ESCALATED') return 'Escalated';
  return 'Open';
}

function normalizePriority(raw: unknown): 'HIGH' | 'MEDIUM' | 'LOW' {
  const p = String(raw || 'MEDIUM').toUpperCase();
  if (p.includes('HIGH')) return 'HIGH';
  if (p.includes('LOW')) return 'LOW';
  return 'MEDIUM';
}

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_STUDENT', 'STUDENT', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json(
        { error: authResult.error || 'Unauthorized' },
        { status: authResult.status || 401 }
      );
    }

    const db = await getDb();
    const filter = buildStudentMatchFilter(authResult.user);

    const [supportTickets, studentIssues] = await Promise.all([
      db.collection('support_tickets').find(filter).sort({ updatedAt: -1, createdAt: -1 }).toArray().catch(() => []),
      db.collection('student_issues').find(filter).sort({ updatedAt: -1, createdAt: -1 }).toArray().catch(() => []),
    ]);

    const seenKeys = new Set<string>();
    const results: Record<string, unknown>[] = [];

    for (const t of [...supportTickets, ...studentIssues] as Document[]) {
      const idStr = String(t._id || t.id || '');
      const ticketId = t.ticketId || `TKT-${idStr.slice(-6).toUpperCase()}`;
      if (seenKeys.has(ticketId) || (idStr && seenKeys.has(idStr))) continue;
      if (idStr) seenKeys.add(idStr);
      seenKeys.add(ticketId);

      results.push({
        id: idStr || ticketId,
        ticketId,
        studentId: t.studentId || '',
        studentName: t.studentName || t.student || 'Student',
        studentEmail: t.studentEmail || t.email || '',
        courseName: t.courseName || t.course || 'General LMS Platform',
        category: t.category || t.type || 'General Support',
        subject: t.subject || t.title || 'Support Ticket',
        description: t.description || '',
        priority: normalizePriority(t.priority),
        status: normalizeStatus(t.status),
        createdAt: Number(t.createdAt || Date.now()),
        updatedAt: Number(t.updatedAt || t.createdAt || Date.now()),
        resolvedAt: t.resolvedAt ? Number(t.resolvedAt) : undefined,
        reply: t.reply || '',
        replies: Array.isArray(t.replies) ? t.replies : [],
        notes: t.notes || '',
      });
    }

    results.sort((a, b) => Number(b.updatedAt || b.createdAt || 0) - Number(a.updatedAt || a.createdAt || 0));

    return NextResponse.json(results);
  } catch (error: unknown) {
    console.error('Error fetching student tickets:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_STUDENT', 'STUDENT', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json(
        { error: authResult.error || 'Unauthorized' },
        { status: authResult.status || 401 }
      );
    }
    const user = authResult.user;

    const body = await req.json();
    const {
      subject,
      description,
      message,
      courseName,
      category,
      priority = 'MEDIUM',
      directToAdmin = true,
    } = body;

    const cleanDescription = String(description || message || '').trim();
    if (!cleanDescription) {
      return NextResponse.json(
        { error: 'Please enter your message or issue description' },
        { status: 400 }
      );
    }

    const rawSubject = String(subject || '').trim();
    const firstLine = cleanDescription.split(/\r?\n/)[0].trim();
    const cleanSubject =
      rawSubject ||
      (firstLine.length > 72 ? `${firstLine.slice(0, 69).trim()}...` : firstLine);

    const db = await getDb();

    // Generate collision-resistant ticket ID
    const count = await db.collection('support_tickets').countDocuments().catch(() => 0);
    const randSuffix = Math.floor(10 + Math.random() * 89);
    const ticketId = `TKT-${1000 + count + 1}-${randSuffix}`;

    const studentDisplayName = user.name || 'Student';
    const studentUserEmail = (user.email || '').toLowerCase().trim();
    const studentId =
      (user as { studentIdNumber?: string }).studentIdNumber ||
      user.id ||
      String(user._id || '') ||
      '';

    const now = Date.now();
    const cleanCourse = String(courseName || '').trim() || 'Direct Admin Support';
    const cleanCategory = String(category || '').trim() || 'Admin Support';

    const newTicket = {
      ticketId,
      studentId,
      studentName: studentDisplayName,
      studentEmail: studentUserEmail,
      courseName: cleanCourse,
      category: cleanCategory,
      subject: cleanSubject,
      description: cleanDescription,
      priority: normalizePriority(priority),
      target: 'ADMIN',
      status: 'Open',
      createdAt: now,
      updatedAt: now,
      replies: [
        {
          id: `msg-${now}`,
          sender: 'student',
          senderName: studentDisplayName,
          text: cleanDescription,
          createdAt: now,
        },
      ],
      reply: '',
    };

    const insertResult = await db.collection('support_tickets').insertOne({ ...newTicket });

    if (!directToAdmin) {
      await db
        .collection('mentor_student_issues')
        .insertOne({
          ...newTicket,
          supportTicketId: insertResult.insertedId.toString(),
          title: cleanSubject,
          student: studentDisplayName,
          course: cleanCourse,
          reportedTime: new Date(now).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
        })
        .catch(() => {});
    }

    return NextResponse.json({
      success: true,
      message: 'Support ticket submitted successfully',
      ticket: {
        ...newTicket,
        id: insertResult.insertedId.toString(),
      },
    });
  } catch (error: unknown) {
    console.error('Error creating support ticket:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
