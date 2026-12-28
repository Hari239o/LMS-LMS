import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getCollection } from '@/lib/server/db';
import { sendPasswordResetCodeEmail } from '@/lib/server/mailer';
import { User } from '@/lib/server/types';

export interface PasswordResetRecord {
  email: string;
  codeHash: string;
  expiresAt: number;
  attempts: number;
  used: boolean;
  createdAt: number;
}

const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const RESEND_COOLDOWN_MS = 45 * 1000; // 45 seconds

export function hashResetCode(email: string, code: string): string {
  return crypto
    .createHash('sha256')
    .update(`${email.trim().toLowerCase()}:${code.trim()}`)
    .digest('hex');
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return NextResponse.json(
        { error: 'Please enter a valid registered email address.' },
        { status: 400 }
      );
    }

    const usersCol = await getCollection<User>('users');
    const user = await usersCol.findOne({ email: rawEmail });

    if (!user) {
      return NextResponse.json(
        { error: 'No account found with that email address.' },
        { status: 404 }
      );
    }

    if (user.status?.toUpperCase() === 'REVOKED' || (user as { isRevoked?: boolean }).isRevoked === true) {
      return NextResponse.json(
        { error: 'This account has been deactivated by an administrator.' },
        { status: 403 }
      );
    }

    const resetCol = await getCollection<PasswordResetRecord>('password_reset_codes');
    const now = Date.now();

    const recent = await resetCol.findOne(
      { email: rawEmail, used: false },
      { sort: { createdAt: -1 } }
    );

    if (recent && now - recent.createdAt < RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((RESEND_COOLDOWN_MS - (now - recent.createdAt)) / 1000);
      return NextResponse.json(
        { error: `Please wait ${waitSec}s before requesting another verification code.` },
        { status: 429 }
      );
    }

    const code = crypto.randomInt(100000, 1000000).toString();
    const codeHash = hashResetCode(rawEmail, code);

    // Invalidate previous active codes for this email
    await resetCol.updateMany(
      { email: rawEmail, used: false },
      { $set: { used: true } }
    );

    await resetCol.insertOne({
      email: rawEmail,
      codeHash,
      expiresAt: now + CODE_TTL_MS,
      attempts: 0,
      used: false,
      createdAt: now,
    });

    await sendPasswordResetCodeEmail(rawEmail, code, user.name);

    return NextResponse.json({
      success: true,
      message: 'A 6-digit verification code has been sent to your email address.',
      expiresInSeconds: Math.floor(CODE_TTL_MS / 1000),
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to send verification code.';
    console.error('[forgot-password] error:', error);
    return NextResponse.json(
      { error: msg.includes('SMTP') ? msg : 'Unable to send verification email right now. Please try again shortly.' },
      { status: 500 }
    );
  }
}
