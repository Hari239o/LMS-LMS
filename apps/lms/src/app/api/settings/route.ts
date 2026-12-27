import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { SystemSettings } from '@/lib/server/types';
import { sanitizeRbacMatrix } from '@/lib/server/rbac';
import { DEFAULT_PLATFORM_SETTINGS, PUT as adminPut } from '../admin/settings/route';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const settingsCol = await getCollection<SystemSettings>('system_settings');
    const doc = await settingsCol.findOne({});
    const merged = { ...DEFAULT_PLATFORM_SETTINGS, ...(doc || {}) };

    return NextResponse.json(
      {
        platformName: merged.platformName,
        supportEmail: merged.supportEmail,
        supportPhone: merged.supportPhone,
        certificateIssuer: merged.certificateIssuer,
        studentSelfRegistration: merged.studentSelfRegistration ?? true,
        allowCourseReviews: merged.allowCourseReviews ?? true,
        autoIssueCertificates: merged.autoIssueCertificates ?? true,
        maintenanceMode: merged.maintenanceMode ?? false,
        maintenanceNotice: merged.maintenanceNotice,
        rbacMatrix: sanitizeRbacMatrix(merged.rbacMatrix),
        updatedAt: merged.updatedAt || null,
      },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (error) {
    console.error('Error fetching public settings:', error);
    return NextResponse.json(DEFAULT_PLATFORM_SETTINGS, {
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    });
  }
}

export const PUT = adminPut;
