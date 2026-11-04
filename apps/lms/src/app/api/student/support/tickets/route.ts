import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Filter, Document } from 'mongodb';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_STUDENT', 'STUDENT', 'ROLE_ADMIN', 'ADMIN']);
    const user = authResult.user;

    const db = await getDb();
    
    // Find tickets belonging to this student (or all if admin)
    const filter: Filter<Document> = {};
    if (user && user.role !== 'ROLE_ADMIN' && user.role !== 'ADMIN') {
      filter.$or = [
        { studentId: user.id || String(user._id || '') },
        { studentEmail: user.email?.toLowerCase() },
      ];
    }

    const tickets = await db
      .collection('support_tickets')
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray()
      .catch(() => []);

    return NextResponse.json(
      tickets.map((t: Document) => ({
        id: String(t._id || t.id),
        ticketId: t.ticketId || `SUP-${String(t._id).slice(-6).toUpperCase()}`,
        studentId: t.studentId,
        studentName: t.studentName || 'Student',
        studentEmail: t.studentEmail || '',
        courseName: t.courseName || 'General Platform',
        category: t.category || 'General Support',
        subject: t.subject || 'Support Ticket',
        description: t.description || '',
        priority: t.priority || 'MEDIUM',
        status: t.status || 'Open',
        createdAt: t.createdAt || Date.now(),
        updatedAt: t.updatedAt || t.createdAt || Date.now(),
        reply: t.reply || '',
        replies: t.replies || [],
      }))
    );
  } catch (error: unknown) {
    console.error('Error fetching student tickets:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    // Authenticate student or permit session
    const authResult = await authenticateRequest(req, ['ROLE_STUDENT', 'STUDENT', 'ROLE_ADMIN', 'ADMIN']);
    const user = authResult.user;

    const body = await req.json();
    const {
      subject,
      description,
      courseName,
      category,
      priority = 'MEDIUM',
      studentName,
      studentEmail,
    } = body;

    if (!subject?.trim() || !description?.trim()) {
      return NextResponse.json(
        { error: 'Subject and problem description are required' },
        { status: 400 }
      );
    }

    const db = await getDb();

    // Generate unique sequential / friendly ticket ID
    const count = await db.collection('support_tickets').countDocuments().catch(() => 0);
    const ticketId = `TKT-${1000 + count + 1}`;

    const studentDisplayName = user?.name || studentName || 'Alex Carter';
    const studentUserEmail = (user?.email || studentEmail || 'alex.carter@student.geonixa.com').toLowerCase();
    const studentId = (user as { studentIdNumber?: string })?.studentIdNumber || user?.id || String(user?._id || '') || 'GNX-ST-0001';

    const newTicket = {
      ticketId,
      studentId,
      studentName: studentDisplayName,
      studentEmail: studentUserEmail,
      courseName: courseName || 'Ultimate TypeScript 5 Bootcamp',
      category: category || 'Video playback',
      subject: subject.trim(),
      description: description.trim(),
      priority: (priority || 'MEDIUM').toUpperCase(),
      status: 'Open',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      replies: [
        {
          id: `msg-${Date.now()}`,
          sender: 'student',
          senderName: studentDisplayName,
          text: description.trim(),
          createdAt: Date.now(),
        },
      ],
      reply: '',
    };

    const insertResult = await db.collection('support_tickets').insertOne(newTicket);

    // Also mirror to mentor_student_issues so mentor dashboard can see it
    await db.collection('mentor_student_issues').insertOne({
      ...newTicket,
      title: subject.trim(),
      student: studentDisplayName,
      course: courseName || 'Ultimate TypeScript 5 Bootcamp',
      reportedTime: new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    }).catch(() => {});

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
