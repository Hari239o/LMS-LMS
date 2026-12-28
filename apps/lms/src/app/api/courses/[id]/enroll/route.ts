import { NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';

export async function POST(
  req: Request,
  { params: _params }: { params: Promise<{ id: string }> }
) {
  const authResult = await authenticateRequest(req).catch(() => ({
    authenticated: false,
    user: null,
  }));

  if (!authResult.authenticated || !authResult.user) {
    return NextResponse.json(
      { error: 'Unauthorized: Self-enrollment is disabled. Only an administrator can grant course access.' },
      { status: 401 }
    );
  }

  return NextResponse.json(
    {
      error: 'Forbidden: Self-enrollment is disabled. Course access is granted exclusively by an administrator.',
    },
    { status: 403 }
  );
}
