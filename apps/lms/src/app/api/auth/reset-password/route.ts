import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getCollection } from '@/lib/server/db';
import { hashPassword } from '@/lib/server/password';
import { User } from '@/lib/server/types';
import { hashResetCode, PasswordResetRecord } from '../forgot-password/route';

const MAX_ATTEMPTS = 5;

function timingSafeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const rawCode = typeof body.code === 'string' ? body.code.replace(/\s+/g, '').trim() : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword.trim() : '';
    const verifyOnly = Boolean(body.verifyOnly);

    if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return NextResponse.json({ error: 'Valid email address is required.' }, { status: 400 });
    }

    if (!/^\d{6}$/.test(rawCode)) {
      return NextResponse.json({ error: 'Please enter the 6-digit verification code.' }, { status: 400 });
    }

    if (!verifyOnly && newPassword.length < 6) {
      return NextResponse.json(
        { error: 'New password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    const resetCol = await getCollection<PasswordResetRecord>('password_reset_codes');
    const record = await resetCol.findOne(
      { email: rawEmail, used: false },
      { sort: { createdAt: -1 } }
    );

    if (!record) {
      return NextResponse.json(
        { error: 'No active reset code found. Please request a new verification code.' },
        { status: 400 }
      );
    }

    if (Date.now() > record.expiresAt) {
      await resetCol.updateOne({ _id: record._id }, { $set: { used: true } });
      return NextResponse.json(
        { error: 'Verification code has expired. Please request a new code.' },
        { status: 400 }
      );
    }

    if (record.attempts >= MAX_ATTEMPTS) {
      await resetCol.updateOne({ _id: record._id }, { $set: { used: true } });
      return NextResponse.json(
        { error: 'Too many incorrect attempts. Please request a new verification code.' },
        { status: 429 }
      );
    }

    const submittedHash = hashResetCode(rawEmail, rawCode);
    if (!timingSafeHexEqual(submittedHash, record.codeHash)) {
      const nextAttempts = record.attempts + 1;
      await resetCol.updateOne(
        { _id: record._id },
        {
          $set: {
            attempts: nextAttempts,
            ...(nextAttempts >= MAX_ATTEMPTS ? { used: true } : {}),
          },
        }
      );
      const remaining = Math.max(0, MAX_ATTEMPTS - nextAttempts);
      return NextResponse.json(
        {
          error:
            remaining > 0
              ? `Invalid verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
              : 'Too many incorrect attempts. Please request a new verification code.',
        },
        { status: remaining > 0 ? 400 : 429 }
      );
    }

    if (verifyOnly) {
      return NextResponse.json({
        success: true,
        verified: true,
        message: 'Verification code confirmed. You can now set a new password.',
      });
    }

    const usersCol = await getCollection<User>('users');
    const user = await usersCol.findOne({ email: rawEmail });
    if (!user) {
      return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
    }

    const newHash = await hashPassword(newPassword);
    await usersCol.updateOne(
      { _id: user._id },
      {
        $set: {
          passwordHash: newHash,
          sessionVersion: (user.sessionVersion || 0) + 1,
          updatedAt: Date.now(),
        },
      }
    );

    await resetCol.updateMany({ email: rawEmail, used: false }, { $set: { used: true } });

    return NextResponse.json({
      success: true,
      message: 'Your password has been updated successfully. You can now sign in.',
    });
  } catch (error: unknown) {
    console.error('[reset-password] error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
