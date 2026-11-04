import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { SystemSettings } from '@/lib/server/types';

export const dynamic = 'force-dynamic';

export interface SpinWheelSlice {
  id: string;
  label: string;
  discount: number;
  code: string;
  color: string;
  probabilityWeight: number;
  type: 'DISCOUNT_PERCENT' | 'FIXED_AMOUNT' | 'FREE_SESSION' | 'SECRET_BUNDLE' | 'RETRY';
  badge?: string;
}

export interface SpinWheelConfig {
  enabled: boolean;
  autoSaturdayOnly: boolean;
  forceActiveToday: boolean;
  maxSpinsPerUser: number;
  offerValidityHours: number;
  bannerHeadline: string;
  bannerSubtext: string;
  slices: SpinWheelSlice[];
}

export const DEFAULT_SPIN_SLICES: SpinWheelSlice[] = [
  { id: 's1', label: '20% OFF Any Course', discount: 20, code: 'SATSPIN20', color: '#FF5500', probabilityWeight: 25, type: 'DISCOUNT_PERCENT', badge: 'Popular' },
  { id: 's2', label: '₹500 Instant Cash', discount: 500, code: 'SATCASH500', color: '#2563EB', probabilityWeight: 15, type: 'FIXED_AMOUNT', badge: 'Direct Credit' },
  { id: 's3', label: '35% OFF Java Track', discount: 35, code: 'JAVA35SAT', color: '#10B981', probabilityWeight: 15, type: 'DISCOUNT_PERCENT', badge: 'Special' },
  { id: 's4', label: 'Free Mentor Mock Interview', discount: 100, code: 'MENTORFREE', color: '#8B5CF6', probabilityWeight: 10, type: 'FREE_SESSION', badge: '1-on-1 Session' },
  { id: 's5', label: '50% Saturday Bumper Deal', discount: 50, code: 'BUMPER50', color: '#EC4899', probabilityWeight: 5, type: 'DISCOUNT_PERCENT', badge: 'Mega Win' },
  { id: 's6', label: '15% OFF Python Track', discount: 15, code: 'PYTHON15', color: '#06B6D4', probabilityWeight: 20, type: 'DISCOUNT_PERCENT', badge: 'Python Lab' },
  { id: 's7', label: 'Secret Certification Pack', discount: 100, code: 'SECRETPACK', color: '#F59E0B', probabilityWeight: 5, type: 'SECRET_BUNDLE', badge: 'Bonus' },
  { id: 's8', label: 'Try Next Saturday', discount: 0, code: 'RETRYSAT', color: '#64748B', probabilityWeight: 5, type: 'RETRY', badge: 'Next Week' },
];

export async function GET(req: Request) {
  try {
    const settingsCol = await getCollection<SystemSettings>('system_settings');
    const systemDoc = await settingsCol.findOne({});

    const spinConfig: SpinWheelConfig = {
      enabled: systemDoc?.spinWheel?.enabled ?? true,
      autoSaturdayOnly: systemDoc?.spinWheel?.autoSaturdayOnly ?? true,
      forceActiveToday: systemDoc?.spinWheel?.forceActiveToday ?? false,
      maxSpinsPerUser: systemDoc?.spinWheel?.maxSpinsPerUser ?? 2, // 2 free spins for every student!
      offerValidityHours: systemDoc?.spinWheel?.offerValidityHours ?? 24,
      bannerHeadline: systemDoc?.spinWheel?.bannerHeadline || '🎡 Saturday Super Spin & Win!',
      bannerSubtext: systemDoc?.spinWheel?.bannerSubtext || 'Every student gets 2 free spins! Refer friends for 50% course fee discounts & unlock unlimited bonus spins!',
      slices: Array.isArray(systemDoc?.spinWheel?.slices) && systemDoc.spinWheel.slices.length > 0
        ? systemDoc.spinWheel.slices
        : DEFAULT_SPIN_SLICES,
    };

    const todayDay = new Date().getDay(); // 0 = Sun, 6 = Sat
    const isSaturday = todayDay === 6;
    const isLive = spinConfig.enabled && (spinConfig.forceActiveToday || (spinConfig.autoSaturdayOnly && isSaturday));

    // Fetch active courses to display for half-price referral
    let courses: Array<{ id: string; title: string; price: number; halfPrice: number }> = [];
    try {
      const coursesCol = await getCollection('courses');
      const dbCourses = await coursesCol.find({}, { projection: { title: 1, price: 1, name: 1 } }).toArray();
      courses = dbCourses.map(c => {
        const price = Number(c.price) || 4999;
        return {
          id: String(c._id || c.id),
          title: c.title || c.name || 'Professional Course Track',
          price,
          halfPrice: Math.round(price / 2),
        };
      });
    } catch {
      // Fallback course defaults
      courses = [
        { id: 'c1', title: 'JAVA Full Stack Track', price: 4999, halfPrice: 2499 },
        { id: 'c2', title: 'Python Data Science Track', price: 4999, halfPrice: 2499 },
      ];
    }

    let userId = 'guest-student';
    let userEmail = 'student@geonixa.com';
    let userName = 'Student';

    try {
      const auth = await authenticateRequest(req);
      if (auth.authenticated && auth.user) {
        userId = auth.user.id || String(auth.user._id || '');
        userEmail = auth.user.email || userEmail;
        userName = auth.user.name || userName;
      }
    } catch {
      // Guest
    }

    const claimsCol = await getCollection('spin_wheel_claims');
    const leadsCol = await getCollection('spin_wheel_leads');
    const controlsCol = await getCollection('spin_user_controls');

    // Check if this student is revoked or has custom controls
    const userControl = await controlsCol.findOne({
      $or: [
        { studentId: userId },
        { studentEmail: userEmail.toLowerCase().trim() }
      ]
    });

    const isRevoked = userControl?.spinStatus === 'PERM_REVOKED' || userControl?.spinStatus === 'TEMP_REVOKED';
    const revokeType = userControl?.spinStatus === 'PERM_REVOKED' ? 'PERMANENT' : (userControl?.spinStatus === 'TEMP_REVOKED' ? 'TEMPORARY' : null);
    const revokeMessage = userControl?.revokedReason || (isRevoked ? 'Your spin privileges have been suspended by administration.' : '');

    // Count user claims in last 24h
    const twentyFourHoursAgo = Date.now() - 24 * 60 * 60 * 1000;
    const recentClaims = await claimsCol.find({
      $or: [{ userId }, { userEmail }],
      claimedAt: { $gte: twentyFourHoursAgo }
    }).sort({ claimedAt: -1 }).toArray();

    const spinsUsed = recentClaims.length;

    // Bonus spins earned: manual admin bonus spins + verified course purchase referrals
    const referralLeads = await leadsCol.find({
      $or: [{ referrerUserId: userId }, { referrerEmail: userEmail }]
    }).toArray();

    const referralBonusSpins = referralLeads.filter(
      (l) => l.status === 'COURSE_PURCHASED' || l.status === 'HALF_PRICE_ENROLLED' || l.bonusAwarded
    ).length;
    const manualBonus = userControl?.manualBonusSpins || 0;
    const bonusSpins = manualBonus + referralBonusSpins;

    const baseAllowedSpins = spinConfig.maxSpinsPerUser || 2;
    const totalAllowedSpins = baseAllowedSpins + bonusSpins;
    const spinsLeft = isRevoked ? 0 : Math.max(0, totalAllowedSpins - spinsUsed);
    const hasSpunToday = spinsLeft <= 0;

    return NextResponse.json({
      isLive,
      isSaturday,
      todayDay,
      config: spinConfig,
      spinsUsed,
      spinsLeft,
      totalAllowedSpins,
      bonusSpins,
      hasSpunToday,
      isRevoked,
      revokeType,
      revokeMessage,
      awardedGifts: userControl?.awardedGifts || [],
      referredFriends: referralLeads,
      previousClaims: recentClaims,
      userName,
      courses,
    });
  } catch (error) {
    console.error('Error fetching spin wheel config:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const settingsCol = await getCollection<SystemSettings>('system_settings');
    const systemDoc = await settingsCol.findOne({});

    const spinConfig: SpinWheelConfig = {
      enabled: systemDoc?.spinWheel?.enabled ?? true,
      autoSaturdayOnly: systemDoc?.spinWheel?.autoSaturdayOnly ?? true,
      forceActiveToday: systemDoc?.spinWheel?.forceActiveToday ?? false,
      maxSpinsPerUser: systemDoc?.spinWheel?.maxSpinsPerUser ?? 2,
      offerValidityHours: systemDoc?.spinWheel?.offerValidityHours ?? 24,
      bannerHeadline: systemDoc?.spinWheel?.bannerHeadline || '🎡 Saturday Super Spin & Win!',
      bannerSubtext: systemDoc?.spinWheel?.bannerSubtext || 'Spin the wheel today to unlock exclusive course discounts & bonuses!',
      slices: Array.isArray(systemDoc?.spinWheel?.slices) && systemDoc.spinWheel.slices.length > 0
        ? systemDoc.spinWheel.slices
        : DEFAULT_SPIN_SLICES,
    };

    const isSaturday = new Date().getDay() === 6;
    const isLive = spinConfig.enabled && (spinConfig.forceActiveToday || (spinConfig.autoSaturdayOnly && isSaturday));

    if (!isLive) {
      return NextResponse.json({
        error: 'The Saturday Spin & Win offer is currently inactive or hidden by administration.',
        isLive: false,
      }, { status: 403 });
    }

    let userIdentifier = 'guest-student';
    let userEmail = 'student@geonixa.com';
    let userName = 'Student';
    let userPhone = '+91 98000 00000';

    // Parse body if provided
    try {
      const body = await req.json();
      if (body.studentName) userName = body.studentName;
      if (body.studentPhone) userPhone = body.studentPhone;
      if (body.studentEmail) userEmail = body.studentEmail;
    } catch {
      // empty body is fine
    }

    try {
      const auth = await authenticateRequest(req);
      if (auth.authenticated && auth.user) {
        userIdentifier = auth.user.id || String(auth.user._id || '');
        userEmail = auth.user.email || userEmail;
        userName = auth.user.name || userName;
        userPhone = auth.user.phone || userPhone;
      }
    } catch {
      // Guest
    }

    const claimsCol = await getCollection('spin_wheel_claims');
    const leadsCol = await getCollection('spin_wheel_leads');
    const controlsCol = await getCollection('spin_user_controls');

    // Revocation enforcement
    const userControl = await controlsCol.findOne({
      $or: [
        { studentId: userIdentifier },
        { studentEmail: userEmail.toLowerCase().trim() }
      ]
    });

    if (userControl?.spinStatus === 'PERM_REVOKED' || userControl?.spinStatus === 'TEMP_REVOKED') {
      return NextResponse.json({
        error: userControl.revokedReason || 'Your spin privileges have been suspended by administration.',
        isRevoked: true,
        revokeType: userControl.spinStatus === 'PERM_REVOKED' ? 'PERMANENT' : 'TEMPORARY',
        spinsLeft: 0,
      }, { status: 403 });
    }

    const twentyFourHoursAgo = Date.now() - 24 * 60 * 60 * 1000;
    const existingClaims = await claimsCol.find({
      $or: [{ userId: userIdentifier }, { userEmail }],
      claimedAt: { $gte: twentyFourHoursAgo }
    }).toArray();

    const spinsUsed = existingClaims.length;

    // Bonus spins: admin manual bonus + verified purchase referrals
    const referralLeads = await leadsCol.find({
      $or: [{ referrerUserId: userIdentifier }, { referrerEmail: userEmail }]
    }).toArray();
    const referralBonus = referralLeads.filter(
      (l) => l.status === 'COURSE_PURCHASED' || l.status === 'HALF_PRICE_ENROLLED' || l.bonusAwarded
    ).length;
    const bonusSpins = (userControl?.manualBonusSpins || 0) + referralBonus;

    const baseAllowedSpins = spinConfig.maxSpinsPerUser || 2;
    const totalAllowedSpins = baseAllowedSpins + bonusSpins;
    const spinsLeftBefore = Math.max(0, totalAllowedSpins - spinsUsed);

    if (spinsLeftBefore <= 0) {
      return NextResponse.json({
        error: 'You have used all your spin chances! Refer a friend to give them 50% OFF any course and unlock an instant bonus spin + exclusive referral gift once they enroll!',
        needsReferral: true,
        spinsLeft: 0,
        hasSpunToday: true,
      }, { status: 429 });
    }

    // Weighted random selection
    const slices = spinConfig.slices;
    const totalWeight = slices.reduce((acc, cur) => acc + (cur.probabilityWeight || 10), 0);
    let randomNum = Math.random() * totalWeight;
    let selectedSlice = slices[0];

    for (let i = 0; i < slices.length; i++) {
      randomNum -= (slices[i].probabilityWeight || 10);
      if (randomNum <= 0) {
        selectedSlice = slices[i];
        break;
      }
    }

    const claimRecord = {
      userId: userIdentifier,
      userName,
      userEmail,
      userPhone,
      sliceId: selectedSlice.id,
      label: selectedSlice.label,
      code: selectedSlice.code,
      discount: selectedSlice.discount,
      type: selectedSlice.type,
      spinNumber: spinsUsed + 1,
      claimedAt: Date.now(),
      expiresAt: Date.now() + (spinConfig.offerValidityHours || 24) * 60 * 60 * 1000,
    };

    await claimsCol.insertOne(claimRecord);

    const newSpinsLeft = Math.max(0, spinsLeftBefore - 1);

    return NextResponse.json({
      success: true,
      winningSlice: selectedSlice,
      claim: claimRecord,
      spinsUsed: spinsUsed + 1,
      spinsLeft: newSpinsLeft,
      totalAllowedSpins,
      bonusSpins,
    });
  } catch (error) {
    console.error('Error executing spin wheel:', error);
    return NextResponse.json({ error: 'Failed to execute spin' }, { status: 500 });
  }
}
