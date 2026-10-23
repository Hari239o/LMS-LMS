import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { ObjectId } from 'mongodb';

export async function DELETE(
  req: Request,
  context: { params: Promise<{ userId: string }> }
) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const { userId } = await context.params;
    if (!userId) {
      return NextResponse.json({ error: 'Mentor identifier is required' }, { status: 400 });
    }

    const profilesCol = await getCollection('mentor_profiles');

    // Attempt to match by ObjectId, id string, userId string, or email
    const query: Record<string, unknown>[] = [
      { id: userId },
      { userId: userId },
      { contactEmail: userId },
      { email: userId },
    ];

    if (ObjectId.isValid(userId)) {
      query.unshift({ _id: new ObjectId(userId) });
    }

    const res = await profilesCol.deleteOne({ $or: query });

    return NextResponse.json({
      success: true,
      deletedCount: res.deletedCount,
      message: 'Mentor profile deleted successfully',
    });
  } catch (err: unknown) {
    console.error('Error deleting mentor profile:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
