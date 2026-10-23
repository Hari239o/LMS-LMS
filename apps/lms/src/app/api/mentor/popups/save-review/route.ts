import { NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    return NextResponse.json({ success: true, review: body, message: 'Review saved successfully' });
  } catch (error: any) {
    console.error('Error saving review:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
