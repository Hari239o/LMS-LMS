import { NextResponse } from 'next/server';
import { getDb } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { ObjectId } from 'mongodb';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['STUDENT', 'ROLE_STUDENT', 'ADMIN', 'ROLE_ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString() || '';
    const userEmail = (user.email || '').toLowerCase().trim();

    const db = await getDb();

    // Check if user has completed profile
    const userDoc = await db.collection('users').findOne({
      $or: [
        ...(ObjectId.isValid(userId) ? [{ _id: new ObjectId(userId) }] : []),
        ...(userId ? [{ id: userId }] : []),
        ...(userEmail ? [{ email: userEmail }] : []),
      ],
    }).catch(() => null);

    const isCompleted = Boolean(
      userDoc?.isProfileCompleted || (
        userDoc?.name &&
        userDoc?.phone &&
        userDoc?.location &&
        userDoc?.learningGoal &&
        (userDoc?.about || userDoc?.bio)
      )
    );

    if (!isCompleted) {
      const existingIncomplete = await db.collection('notifications').findOne({
        type: 'PROFILE_INCOMPLETE',
        $or: [
          ...(userEmail ? [{ targetUserEmail: userEmail }] : []),
          ...(userId ? [{ targetUserId: userId }] : []),
        ],
        read: false,
      }).catch(() => null);

      if (!existingIncomplete) {
        await db.collection('notifications').insertOne({
          title: 'Action Required: Incomplete Profile',
          message: 'Your student profile details are incomplete. Please complete your profile in Settings to access all features.',
          type: 'PROFILE_INCOMPLETE',
          targetRole: 'STUDENT',
          targetUserId: userId,
          targetUserEmail: userEmail,
          actionUrl: '/student/settings',
          createdAt: Date.now(),
          read: false,
        }).catch(() => {});
      }
    }

    const notifications = await db.collection('notifications').find({
      $or: [
        { targetRole: 'STUDENT' },
        ...(userEmail ? [{ targetUserEmail: userEmail }] : []),
        ...(userId ? [{ targetUserId: userId }] : []),
      ],
    }).sort({ createdAt: -1 }).limit(25).toArray().catch(() => []);

    const unreadCount = notifications.filter((n) => !n.read).length;

    return NextResponse.json({
      notifications: notifications.map((n) => ({
        id: n._id.toString(),
        title: n.title,
        message: n.message,
        type: n.type,
        actionUrl: n.actionUrl || '/student/settings',
        createdAt: n.createdAt,
        read: Boolean(n.read),
      })),
      unreadCount,
      isProfileCompleted: isCompleted,
    });
  } catch (error: unknown) {
    console.error('Error fetching student notifications:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['STUDENT', 'ROLE_STUDENT', 'ADMIN', 'ROLE_ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const user = authResult.user;
    const userId = user.id || user._id?.toString() || '';
    const userEmail = (user.email || '').toLowerCase().trim();

    const body = await req.json();
    const { id, markAllRead } = body;
    const db = await getDb();

    // Check if user has completed profile
    const userDoc = await db.collection('users').findOne({
      $or: [
        ...(ObjectId.isValid(userId) ? [{ _id: new ObjectId(userId) }] : []),
        ...(userId ? [{ id: userId }] : []),
        ...(userEmail ? [{ email: userEmail }] : []),
      ],
    }).catch(() => null);

    const isCompleted = Boolean(
      userDoc?.isProfileCompleted || (
        userDoc?.name &&
        userDoc?.phone &&
        userDoc?.location &&
        userDoc?.learningGoal &&
        (userDoc?.about || userDoc?.bio)
      )
    );

    if (markAllRead) {
      // If profile is incomplete, preserve PROFILE_INCOMPLETE as unread
      const query: Record<string, unknown> = {
        $or: [
          { targetRole: 'STUDENT' },
          ...(userEmail ? [{ targetUserEmail: userEmail }] : []),
          ...(userId ? [{ targetUserId: userId }] : []),
        ],
      };
      if (!isCompleted) {
        query.type = { $ne: 'PROFILE_INCOMPLETE' };
      }
      await db.collection('notifications').updateMany(
        query,
        { $set: { read: true } }
      );
      return NextResponse.json({ success: true });
    }

    if (id && ObjectId.isValid(id)) {
      if (!isCompleted) {
        const targetNotif = await db.collection('notifications').findOne({ _id: new ObjectId(id) }).catch(() => null);
        if (targetNotif?.type === 'PROFILE_INCOMPLETE') {
          return NextResponse.json({ 
            error: 'Profile incomplete notification cannot be dismissed until profile is completed.' 
          }, { status: 400 });
        }
      }
      await db.collection('notifications').updateOne(
        { _id: new ObjectId(id) },
        { $set: { read: true } }
      );
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Notification ID required' }, { status: 400 });
  } catch (error: unknown) {
    console.error('Error updating student notifications:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
