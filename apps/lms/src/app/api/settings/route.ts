import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { SystemSettings } from '@/lib/server/types';
import { DEFAULT_PLATFORM_SETTINGS, PUT as adminPut } from '../admin/settings/route';

export async function GET() {
  try {
    const settingsCol = await getCollection<SystemSettings>('system_settings');
    const doc = await settingsCol.findOne({});
    const merged = { ...DEFAULT_PLATFORM_SETTINGS, ...(doc || {}) };

    // Return only public non-sensitive platform configuration
    return NextResponse.json({
      platformName: merged.platformName,
      supportEmail: merged.supportEmail,
      supportPhone: merged.supportPhone,
      defaultLanguage: merged.defaultLanguage,
      defaultTimeZone: merged.defaultTimeZone,
      defaultCurrency: merged.defaultCurrency,
      certificateIssuer: merged.certificateIssuer,
      studentSelfRegistration: merged.studentSelfRegistration ?? true,
      allowCourseReviews: merged.allowCourseReviews ?? true,
      autoIssueCertificates: merged.autoIssueCertificates ?? true,
      maintenanceMode: merged.maintenanceMode ?? false,
      maintenanceNotice: merged.maintenanceNotice,
      mentorSignupAdminOnly: merged.mentorSignupAdminOnly ?? true,
      mentorApprovalRequired: merged.mentorApprovalRequired ?? true,
      coursePublicationReviewRequired: merged.coursePublicationReviewRequired ?? true,
      rbacMatrix: merged.rbacMatrix || [],
      updatedAt: merged.updatedAt || null,
    });
  } catch (error) {
    console.error('Error fetching public settings:', error);
    return NextResponse.json(DEFAULT_PLATFORM_SETTINGS);
  }
}

export const PUT = adminPut;
