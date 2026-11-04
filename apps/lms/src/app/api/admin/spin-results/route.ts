import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { ObjectId, Filter, Document } from 'mongodb';

export const dynamic = 'force-dynamic';

export interface AwardedGift {
  giftId: string;
  title: string;
  code: string;
  giftType: string;
  awardedAt: number;
  leadId?: string;
  friendName?: string;
  courseTitle?: string;
  note?: string;
}

export interface SpinResultLead {
  _id?: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhone?: string;
  spinsUsed: number;
  totalAllowedSpins: number;
  bonusSpins: number;
  spinStatus: 'ACTIVE' | 'TEMP_REVOKED' | 'PERM_REVOKED';
  revokedReason?: string;
  revokedAt?: number;
  awardedGifts: AwardedGift[];
  prizesWon: Array<{
    sliceId: string;
    label: string;
    code: string;
    discount: number;
    type: string;
    claimedAt: number;
  }>;
  referredFriends: Array<{
    leadId: string;
    friendName: string;
    friendEmail: string;
    friendPhone: string;
    courseId: string;
    courseTitle: string;
    listedPrice: number;
    halfPrice: number;
    discountCode: string;
    status: 'NEW_LEAD' | 'CONTACTED' | 'COURSE_PURCHASED' | 'HALF_PRICE_ENROLLED' | 'DISQUALIFIED';
    bonusAwarded?: boolean;
    createdAt: number;
  }>;
  createdAt: number;
  updatedAt: number;
}

// Initial demonstration data for lead generation pipeline if empty
const DEMO_LEAD_RECORDS: SpinResultLead[] = [
  {
    studentId: 'std_101',
    studentName: 'Aarav Patel',
    studentEmail: 'aarav.patel@gmail.com',
    studentPhone: '+91 98201 45892',
    spinsUsed: 3,
    totalAllowedSpins: 3,
    bonusSpins: 1,
    spinStatus: 'ACTIVE',
    awardedGifts: [
      {
        giftId: 'g_001',
        title: 'VIP 1-on-1 Mentor Mock Interview Pass',
        code: 'VIPMOCK-AARAV',
        giftType: 'MENTOR_PASS',
        awardedAt: Date.now() - 40 * 60 * 1000,
        friendName: 'Rohan Sharma',
        courseTitle: 'JAVA Full Stack Track',
        note: 'Friend Rohan enrolled at half price! Bonus spin and VIP mock interview unlocked.'
      }
    ],
    prizesWon: [
      {
        sliceId: 's5',
        label: '50% Saturday Bumper Deal',
        code: 'BUMPER50',
        discount: 50,
        type: 'DISCOUNT_PERCENT',
        claimedAt: Date.now() - 2 * 3600 * 1000,
      },
      {
        sliceId: 's2',
        label: '₹500 Instant Cash',
        code: 'SATCASH500',
        discount: 500,
        type: 'FIXED_AMOUNT',
        claimedAt: Date.now() - 1.8 * 3600 * 1000,
      },
      {
        sliceId: 's1',
        label: '20% OFF Any Course',
        code: 'SATSPIN20',
        discount: 20,
        type: 'DISCOUNT_PERCENT',
        claimedAt: Date.now() - 40 * 60 * 1000,
      }
    ],
    referredFriends: [
      {
        leadId: 'lead_001',
        friendName: 'Rohan Sharma',
        friendEmail: 'rohan.sharma99@gmail.com',
        friendPhone: '+91 98450 11234',
        courseId: '6adc64785465a234dc1abf77',
        courseTitle: 'JAVA Full Stack Track',
        listedPrice: 4999,
        halfPrice: 2499,
        discountCode: 'HALF50-ROHAN',
        status: 'COURSE_PURCHASED',
        bonusAwarded: true,
        createdAt: Date.now() - 45 * 60 * 1000,
      }
    ],
    createdAt: Date.now() - 3 * 3600 * 1000,
    updatedAt: Date.now() - 45 * 60 * 1000,
  },
  {
    studentId: 'std_102',
    studentName: 'Sneha Kulkarni',
    studentEmail: 'sneha.k@outlook.com',
    studentPhone: '+91 97663 88410',
    spinsUsed: 2,
    totalAllowedSpins: 2,
    bonusSpins: 0,
    spinStatus: 'ACTIVE',
    awardedGifts: [],
    prizesWon: [
      {
        sliceId: 's6',
        label: '15% OFF Python Track',
        code: 'PYTHON15',
        discount: 15,
        type: 'DISCOUNT_PERCENT',
        claimedAt: Date.now() - 5 * 3600 * 1000,
      }
    ],
    referredFriends: [
      {
        leadId: 'lead_002',
        friendName: 'Priya Deshmukh',
        friendEmail: 'priya.desh@gmail.com',
        friendPhone: '+91 98112 33455',
        courseId: '6adc64785465a234dc1abf88',
        courseTitle: 'Python Data Science Track',
        listedPrice: 4999,
        halfPrice: 2499,
        discountCode: 'HALF50-PRIYA',
        status: 'NEW_LEAD',
        createdAt: Date.now() - 30 * 60 * 1000,
      }
    ],
    createdAt: Date.now() - 5 * 3600 * 1000,
    updatedAt: Date.now() - 30 * 60 * 1000,
  },
  {
    studentId: 'std_103',
    studentName: 'Vikramaditya Rao',
    studentEmail: 'vikram.rao@gmail.com',
    studentPhone: '+91 99001 77623',
    spinsUsed: 3,
    totalAllowedSpins: 3,
    bonusSpins: 1,
    spinStatus: 'ACTIVE',
    awardedGifts: [
      {
        giftId: 'g_002',
        title: '₹500 Direct Course Cash Back',
        code: 'CASH500-VIKRAM',
        giftType: 'CASH_REWARD',
        awardedAt: Date.now() - 1 * 3600 * 1000,
        friendName: 'Ananya Verma',
        courseTitle: 'JAVA Full Stack Track',
        note: 'Friend enrolled in JAVA track!'
      }
    ],
    prizesWon: [
      {
        sliceId: 's5',
        label: '50% Saturday Bumper Deal',
        code: 'BUMPER50',
        discount: 50,
        type: 'DISCOUNT_PERCENT',
        claimedAt: Date.now() - 8 * 3600 * 1000,
      },
      {
        sliceId: 's1',
        label: '20% OFF Any Course',
        code: 'SATSPIN20',
        discount: 20,
        type: 'DISCOUNT_PERCENT',
        claimedAt: Date.now() - 7.5 * 3600 * 1000,
      },
      {
        sliceId: 's3',
        label: 'Free Mentor Mock Interview',
        code: 'MENTORFREE',
        discount: 100,
        type: 'FREE_SESSION',
        claimedAt: Date.now() - 1 * 3600 * 1000,
      }
    ],
    referredFriends: [
      {
        leadId: 'lead_003',
        friendName: 'Ananya Verma',
        friendEmail: 'ananya.v@gmail.com',
        friendPhone: '+91 96488 99881',
        courseId: '6adc64785465a234dc1abf77',
        courseTitle: 'JAVA Full Stack Track',
        listedPrice: 4999,
        halfPrice: 2499,
        discountCode: 'HALF50-ANANYA',
        status: 'COURSE_PURCHASED',
        bonusAwarded: true,
        createdAt: Date.now() - 2 * 3600 * 1000,
      }
    ],
    createdAt: Date.now() - 8 * 3600 * 1000,
    updatedAt: Date.now() - 1 * 3600 * 1000,
  },
  {
    studentId: 'std_104',
    studentName: 'Kavya Nair',
    studentEmail: 'kavya.nair@gmail.com',
    studentPhone: '+91 94471 22890',
    spinsUsed: 2,
    totalAllowedSpins: 2,
    bonusSpins: 0,
    spinStatus: 'TEMP_REVOKED',
    revokedReason: 'Multiple duplicate guest submissions under review.',
    revokedAt: Date.now() - 2 * 3600 * 1000,
    awardedGifts: [],
    prizesWon: [
      {
        sliceId: 's7',
        label: 'Secret Certification Pack',
        code: 'SECRETPACK',
        discount: 100,
        type: 'SECRET_BUNDLE',
        claimedAt: Date.now() - 10 * 3600 * 1000,
      },
      {
        sliceId: 's2',
        label: '₹500 Instant Cash',
        code: 'SATCASH500',
        discount: 500,
        type: 'FIXED_AMOUNT',
        claimedAt: Date.now() - 9.8 * 3600 * 1000,
      }
    ],
    referredFriends: [],
    createdAt: Date.now() - 10 * 3600 * 1000,
    updatedAt: Date.now() - 9.8 * 3600 * 1000,
  }
];

export async function GET() {
  try {
    const leadsCol = await getCollection('spin_wheel_leads');
    const claimsCol = await getCollection('spin_wheel_claims');
    const controlsCol = await getCollection('spin_user_controls');

    // Fetch existing claims, leads and user controls
    let dbLeads = await leadsCol.find({}).sort({ createdAt: -1 }).toArray();
    let dbClaims = await claimsCol.find({}).sort({ claimedAt: -1 }).toArray();
    let dbControls = await controlsCol.find({}).toArray();

    // If database has no records yet, seed with demo data
    if (dbLeads.length === 0 && dbClaims.length === 0) {
      for (const rec of DEMO_LEAD_RECORDS) {
        for (const prize of rec.prizesWon) {
          await claimsCol.insertOne({
            userId: rec.studentId,
            userName: rec.studentName,
            userEmail: rec.studentEmail,
            userPhone: rec.studentPhone,
            sliceId: prize.sliceId,
            label: prize.label,
            code: prize.code,
            discount: prize.discount,
            type: prize.type,
            claimedAt: prize.claimedAt,
          });
        }
        for (const friend of rec.referredFriends) {
          await leadsCol.insertOne({
            referrerUserId: rec.studentId,
            referrerName: rec.studentName,
            referrerEmail: rec.studentEmail,
            referrerPhone: rec.studentPhone,
            friendName: friend.friendName,
            friendEmail: friend.friendEmail,
            friendPhone: friend.friendPhone,
            courseId: friend.courseId,
            courseTitle: friend.courseTitle,
            listedPrice: friend.listedPrice,
            halfPrice: friend.halfPrice,
            discountCode: friend.discountCode,
            status: friend.status,
            bonusAwarded: friend.bonusAwarded || false,
            createdAt: friend.createdAt,
            updatedAt: friend.createdAt,
          });
        }
        if (rec.spinStatus !== 'ACTIVE' || rec.awardedGifts.length > 0) {
          await controlsCol.insertOne({
            studentId: rec.studentId,
            studentEmail: rec.studentEmail,
            spinStatus: rec.spinStatus,
            revokedReason: rec.revokedReason || '',
            revokedAt: rec.revokedAt,
            manualBonusSpins: rec.bonusSpins,
            awardedGifts: rec.awardedGifts,
            updatedAt: rec.updatedAt,
          });
        }
      }
      dbLeads = await leadsCol.find({}).sort({ createdAt: -1 }).toArray();
      dbClaims = await claimsCol.find({}).sort({ claimedAt: -1 }).toArray();
      dbControls = await controlsCol.find({}).toArray();
    }

    // Build control map by studentId and studentEmail
    interface UserControlDoc {
      studentId?: string;
      studentEmail?: string;
      spinStatus?: 'PERM_REVOKED' | 'TEMP_REVOKED' | 'ACTIVE';
      revokedReason?: string;
      revokedAt?: number;
      manualBonusSpins?: number;
      awardedGifts?: AwardedGift[];
      updatedAt?: number;
    }
    const controlMap: Record<string, UserControlDoc> = {};
    for (const rawCtrl of dbControls) {
      const ctrl = rawCtrl as unknown as UserControlDoc;
      if (ctrl.studentId) controlMap[ctrl.studentId] = ctrl;
      if (ctrl.studentEmail) controlMap[ctrl.studentEmail.toLowerCase()] = ctrl;
    }

    // Aggregate into Student Results
    const studentMap: Record<string, SpinResultLead> = {};

    for (const claim of dbClaims) {
      const sId = String(claim.userId || claim.userEmail || 'guest');
      const emailKey = String(claim.userEmail || '').toLowerCase();
      const ctrl = controlMap[sId] || controlMap[emailKey];

      if (!studentMap[sId]) {
        studentMap[sId] = {
          studentId: sId,
          studentName: claim.userName || 'Student Participant',
          studentEmail: claim.userEmail || 'student@geonixa.com',
          studentPhone: claim.userPhone || '+91 98000 00000',
          spinsUsed: 0,
          totalAllowedSpins: 2,
          bonusSpins: ctrl?.manualBonusSpins || 0,
          spinStatus: ctrl?.spinStatus || 'ACTIVE',
          revokedReason: ctrl?.revokedReason || '',
          revokedAt: ctrl?.revokedAt,
          awardedGifts: ctrl?.awardedGifts || [],
          prizesWon: [],
          referredFriends: [],
          createdAt: claim.claimedAt || Date.now(),
          updatedAt: claim.claimedAt || Date.now(),
        };
      }
      studentMap[sId].spinsUsed += 1;
      studentMap[sId].prizesWon.push({
        sliceId: claim.sliceId || 's1',
        label: claim.label || 'Course Discount',
        code: claim.code || 'SPINWIN',
        discount: claim.discount || 20,
        type: claim.type || 'DISCOUNT_PERCENT',
        claimedAt: claim.claimedAt || Date.now(),
      });
    }

    for (const lead of dbLeads) {
      const sId = String(lead.referrerUserId || lead.referrerEmail || 'guest');
      const emailKey = String(lead.referrerEmail || '').toLowerCase();
      const ctrl = controlMap[sId] || controlMap[emailKey];

      if (!studentMap[sId]) {
        studentMap[sId] = {
          studentId: sId,
          studentName: lead.referrerName || 'Student Referrer',
          studentEmail: lead.referrerEmail || 'student@geonixa.com',
          studentPhone: lead.referrerPhone || '+91 98000 00000',
          spinsUsed: 2,
          totalAllowedSpins: 2,
          bonusSpins: ctrl?.manualBonusSpins || 0,
          spinStatus: ctrl?.spinStatus || 'ACTIVE',
          revokedReason: ctrl?.revokedReason || '',
          revokedAt: ctrl?.revokedAt,
          awardedGifts: ctrl?.awardedGifts || [],
          prizesWon: [],
          referredFriends: [],
          createdAt: lead.createdAt || Date.now(),
          updatedAt: lead.createdAt || Date.now(),
        };
      }

      // If friend enrolled/purchased or bonus awarded, count toward bonus spins
      if (lead.status === 'COURSE_PURCHASED' || lead.status === 'HALF_PRICE_ENROLLED' || lead.bonusAwarded) {
        studentMap[sId].bonusSpins += 1;
      }

      studentMap[sId].totalAllowedSpins = 2 + studentMap[sId].bonusSpins;
      studentMap[sId].referredFriends.push({
        leadId: String(lead._id || lead.leadId || Math.random()),
        friendName: lead.friendName,
        friendEmail: lead.friendEmail,
        friendPhone: lead.friendPhone,
        courseId: lead.courseId,
        courseTitle: lead.courseTitle,
        listedPrice: lead.listedPrice || 4999,
        halfPrice: lead.halfPrice || Math.round((lead.listedPrice || 4999) / 2),
        discountCode: lead.discountCode || `HALF50-${lead.friendName?.slice(0, 4).toUpperCase()}`,
        status: lead.status || 'NEW_LEAD',
        bonusAwarded: lead.bonusAwarded || false,
        createdAt: lead.createdAt || Date.now(),
      });
    }

    // Attach any controls for students that have no claims yet
    for (const ctrl of dbControls) {
      const sId = ctrl.studentId || ctrl.studentEmail;
      if (sId && !studentMap[sId]) {
        studentMap[sId] = {
          studentId: sId,
          studentName: ctrl.studentName || 'Student Participant',
          studentEmail: ctrl.studentEmail || '',
          studentPhone: ctrl.studentPhone,
          spinsUsed: 0,
          totalAllowedSpins: 2 + (ctrl.manualBonusSpins || 0),
          bonusSpins: ctrl.manualBonusSpins || 0,
          spinStatus: ctrl.spinStatus || 'ACTIVE',
          revokedReason: ctrl.revokedReason || '',
          revokedAt: ctrl.revokedAt,
          awardedGifts: ctrl.awardedGifts || [],
          prizesWon: [],
          referredFriends: [],
          createdAt: ctrl.updatedAt || Date.now(),
          updatedAt: ctrl.updatedAt || Date.now(),
        };
      }
    }

    const students = Object.values(studentMap).sort((a, b) => b.updatedAt - a.updatedAt);

    // Compute Totals
    const totalSpins = dbClaims.length;
    const totalReferredFriends = dbLeads.length;
    const totalLeads = students.length + totalReferredFriends;
    const halfPricePipelineValue = dbLeads.reduce((acc, lead) => acc + (lead.halfPrice || 2499), 0);
    const totalHalfPriceEnrolled = dbLeads.filter(
      l => l.status === 'COURSE_PURCHASED' || l.status === 'HALF_PRICE_ENROLLED'
    ).length;
    const totalRevokedStudents = students.filter(s => s.spinStatus !== 'ACTIVE').length;

    return NextResponse.json({
      success: true,
      metrics: {
        totalSpins,
        totalLeads,
        totalReferredFriends,
        halfPricePipelineValue,
        totalHalfPriceEnrolled,
        totalRevokedStudents,
      },
      students,
      rawLeads: dbLeads,
    });
  } catch (error) {
    console.error('Error fetching admin spin results:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { action } = body;

    const leadsCol = await getCollection('spin_wheel_leads');
    const controlsCol = await getCollection('spin_user_controls');

    // 1. ACTION: Revoke or Restore Student Spins
    if (action === 'SET_SPIN_STATUS' || action === 'REVOKE_SPINS' || action === 'RESTORE_SPINS') {
      const { studentId, studentEmail, status, reason } = body;
      const targetStatus = action === 'RESTORE_SPINS' ? 'ACTIVE' : (status || 'TEMP_REVOKED');

      if (!studentId && !studentEmail) {
        return NextResponse.json({ error: 'studentId or studentEmail required' }, { status: 400 });
      }

      const filter: Record<string, unknown>[] = [];
      if (studentId) filter.push({ studentId });
      if (studentEmail) filter.push({ studentEmail: studentEmail.toLowerCase().trim() });

      await controlsCol.updateOne(
        { $or: filter },
        {
          $set: {
            studentId,
            studentEmail: (studentEmail || '').toLowerCase().trim(),
            spinStatus: targetStatus,
            revokedReason: targetStatus === 'ACTIVE' ? '' : (reason || 'Revoked by administration'),
            revokedAt: targetStatus === 'ACTIVE' ? null : Date.now(),
            updatedAt: Date.now(),
          }
        },
        { upsert: true }
      );

      return NextResponse.json({
        success: true,
        message: `Student spin privileges set to ${targetStatus}`,
        spinStatus: targetStatus,
      });
    }

    // 2. ACTION: Grant Extra Spin and Gift (when friend buys course)
    if (action === 'GRANT_SPIN_AND_GIFT') {
      const {
        studentId,
        studentEmail,
        leadId,
        bonusSpinsToAdd = 1,
        giftTitle = 'Exclusive Course Mastery Gift Pass',
        giftCode = `GIFT-${Math.floor(1000 + Math.random() * 9000)}`,
        giftType = 'EXCLUSIVE_GIFT',
        friendName,
        courseTitle,
        note,
      } = body;

      if (!studentId && !studentEmail) {
        return NextResponse.json({ error: 'studentId or studentEmail required' }, { status: 400 });
      }

      // If leadId is provided, mark lead as COURSE_PURCHASED
      if (leadId) {
        let leadFilter: Filter<Document> = { leadId };
        if (ObjectId.isValid(leadId)) {
          leadFilter = { $or: [{ _id: new ObjectId(leadId) }, { leadId }, { _id: leadId }] };
        }
        await leadsCol.updateOne(leadFilter, {
          $set: {
            status: 'COURSE_PURCHASED',
            bonusAwarded: true,
            updatedAt: Date.now(),
          }
        });
      }

      const newGift: AwardedGift = {
        giftId: `gift_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        title: giftTitle,
        code: giftCode.toUpperCase(),
        giftType,
        awardedAt: Date.now(),
        leadId,
        friendName,
        courseTitle,
        note: note || `Awarded for friend enrollment in ${courseTitle || 'Geonixa Course Track'}`,
      };

      const controlFilter: Record<string, unknown>[] = [];
      if (studentId) controlFilter.push({ studentId });
      if (studentEmail) controlFilter.push({ studentEmail: studentEmail.toLowerCase().trim() });

      await controlsCol.updateOne(
        { $or: controlFilter },
        {
          $inc: { manualBonusSpins: Number(bonusSpinsToAdd) || 1 },
          $push: { awardedGifts: newGift as unknown as never },
          $set: {
            studentId,
            studentEmail: (studentEmail || '').toLowerCase().trim(),
            spinStatus: 'ACTIVE', // Ensure active so student can use their new spin
            updatedAt: Date.now(),
          }
        },
        { upsert: true }
      );

      return NextResponse.json({
        success: true,
        message: `Granted +${bonusSpinsToAdd} spin and gift "${giftTitle}" (Code: ${newGift.code})!`,
        gift: newGift,
      });
    }

    // 3. ACTION: Update Lead Status (e.g. NEW_LEAD, CONTACTED, COURSE_PURCHASED, DISQUALIFIED)
    const { leadId, status } = body;
    if (!leadId || !status) {
      return NextResponse.json({ error: 'leadId and status are required' }, { status: 400 });
    }

    let filter: Filter<Document> = { leadId };
    if (ObjectId.isValid(leadId)) {
      filter = { $or: [{ _id: new ObjectId(leadId) }, { leadId }, { _id: leadId }] };
    }

    await leadsCol.updateOne(filter, {
      $set: { status, updatedAt: Date.now() }
    });

    return NextResponse.json({ success: true, leadId, status });
  } catch (error) {
    console.error('Error in spin-results PATCH handler:', error);
    return NextResponse.json({ error: 'Failed to execute administration action' }, { status: 500 });
  }
}
