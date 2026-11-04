import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      friendName,
      friendEmail,
      friendPhone,
      courseId,
      courseTitle,
      coursePrice,
      referrerName: customReferrerName,
      referrerPhone: customReferrerPhone,
    } = body;

    if (!friendName || !friendPhone) {
      return NextResponse.json({ error: 'Friend Name and WhatsApp/Phone number are required.' }, { status: 400 });
    }

    let referrerUserId = 'guest_student';
    let referrerName = customReferrerName || 'Student';
    let referrerEmail = 'student@geonixa.com';
    let referrerPhone = customReferrerPhone || '+91 98000 00000';

    try {
      const auth = await authenticateRequest(req);
      if (auth.authenticated && auth.user) {
        referrerUserId = auth.user.id || String(auth.user._id || '');
        referrerName = auth.user.name || referrerName;
        referrerEmail = auth.user.email || referrerEmail;
        referrerPhone = auth.user.phone || referrerPhone;
      }
    } catch {
      // Allow guest referral
    }

    const listedPrice = Number(coursePrice) || 4999;
    const halfPrice = Math.round(listedPrice / 2);
    const cleanFriendCode = `HALF50-${friendName.trim().split(' ')[0].toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const leadRecord = {
      referrerUserId,
      referrerName,
      referrerEmail,
      referrerPhone,
      friendName: friendName.trim(),
      friendEmail: (friendEmail || '').trim(),
      friendPhone: friendPhone.trim(),
      courseId: courseId || 'general',
      courseTitle: courseTitle || 'Full Course Track',
      listedPrice,
      halfPrice,
      discountCode: cleanFriendCode,
      status: 'NEW_LEAD',
      bonusSpinAwarded: true,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const leadsCol = await getCollection('spin_wheel_leads');
    const result = await leadsCol.insertOne(leadRecord);

    return NextResponse.json({
      success: true,
      message: `Friend ${friendName} successfully referred for 50% course discount! +1 Bonus Spin unlocked!`,
      leadId: result.insertedId,
      discountCode: cleanFriendCode,
      halfPrice,
      listedPrice,
      bonusSpinAdded: true,
    });
  } catch (error) {
    console.error('Error submitting friend referral lead:', error);
    return NextResponse.json({ error: 'Failed to process friend referral' }, { status: 500 });
  }
}
