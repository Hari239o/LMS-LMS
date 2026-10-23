import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { Video } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const videosCol = await getCollection<Video>('videos');
    const videos = await videosCol.find({}).sort({ createdAt: -1 }).toArray();

    return NextResponse.json(
      videos.map((v) => ({ ...v, id: v.id || v._id?.toString() }))
    );
  } catch (error: any) {
    console.error('Error fetching admin videos:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
