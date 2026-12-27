import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { enforceRbacPermission } from '@/lib/server/rbac';
import { MentorInvitation } from '@/lib/server/types';
import crypto from 'crypto';

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const rbacDenied = await enforceRbacPermission(authResult.user, 'p2');
    if (rbacDenied) return rbacDenied;

    const admin = authResult.user;
    const body = await req.json().catch(() => ({}));
    const email = body.email ? String(body.email).trim().toLowerCase() : undefined;

    const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let codeSuffix = '';
    for (let i = 0; i < 10; i++) {
      codeSuffix += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    }
    const invitationCode = `GNX-INV-${codeSuffix}`;

    const inviteCol = await getCollection<MentorInvitation>('mentor_invitations');
    const now = Date.now();
    const expiresAt = now + 30 * 24 * 60 * 60 * 1000; // 30 days

    const invitation: MentorInvitation = {
      invitationCode,
      email,
      createdBy: admin.email,
      status: 'PENDING',
      expiresAt,
      createdAt: now,
    };

    const res = await inviteCol.insertOne(invitation);
    return NextResponse.json({
      ...invitation,
      id: res.insertedId.toString(),
    });
  } catch (error: any) {
    console.error('Error creating mentor invitation:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
