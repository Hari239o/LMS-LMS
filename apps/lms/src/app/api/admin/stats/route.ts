import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { User, Video } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const usersCol = await getCollection<User>('users');
    const videosCol = await getCollection<Video>('videos');

    const totalUsers = await usersCol.countDocuments();
    const totalVideos = await videosCol.countDocuments();
    const recentVideos = await videosCol.find({}).sort({ createdAt: -1 }).limit(5).toArray();

    return NextResponse.json({
      totalUsers: totalUsers,
      totalVideos: totalVideos,
      totalStorage: totalVideos * 48 * 1024 * 1024,
      recentUploads: recentVideos.map((v) => ({ ...v, id: v.id || v._id?.toString() })),
    });
  } catch (error: any) {
    console.error('Error fetching admin stats:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
