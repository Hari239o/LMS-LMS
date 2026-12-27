import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { SystemSettings, User, AdminAuthorizedUser } from '@/lib/server/types';

export const DEFAULT_PLATFORM_SETTINGS: Partial<SystemSettings> = {
  platformName: 'Geonixa LMS Enterprise Edition',
  supportEmail: 'operations@geonixa.com',
  supportPhone: '+1 (800) 555-0199',
  defaultLanguage: 'English (United States)',
  defaultTimeZone: 'Eastern Time (EST)',
  defaultCurrency: 'USD — US Dollar',
  certificateIssuer: 'GEONIXA Learning Academy',
  studentSelfRegistration: true,
  allowCourseReviews: true,
  autoIssueCertificates: true,
  maintenanceMode: false,
  maintenanceNotice: 'The platform is undergoing scheduled maintenance. Please check back shortly.',
  mentorSignupAdminOnly: true,
  mentorApprovalRequired: true,
  coursePublicationReviewRequired: true,
};

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const settingsCol = await getCollection<SystemSettings>('system_settings');
    const settings = await settingsCol.findOne({});

    return NextResponse.json({
      ...DEFAULT_PLATFORM_SETTINGS,
      ...(settings || {}),
    });
  } catch (error: unknown) {
    console.error('Error fetching admin settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const settingsCol = await getCollection<SystemSettings>('system_settings');

    const updateFields = { ...body, updatedAt: Date.now() };
    delete updateFields._id;

    await settingsCol.updateOne({}, { $set: updateFields }, { upsert: true });

    // Dynamically sync Admin Portal whitelist with User accounts in MongoDB
    if (Array.isArray(updateFields.adminPortalAccessList)) {
      try {
        const usersCol = await getCollection<User>('users');
        const allowedEmails = new Set<string>(
          (updateFields.adminPortalAccessList as AdminAuthorizedUser[])
            .map((u) => (u.email || '').trim().toLowerCase())
            .filter(Boolean)
        );
        const protectedMasterEmails = new Set([
          'harikishorereddy9908@gmail.com',
          'admin@geonixa.com',
          'admin@meet.com',
          'admin@rcrd.com',
          'geonixa@rcrd.com',
        ]);

        if (allowedEmails.size > 0) {
          await usersCol.updateMany(
            { email: { $in: Array.from(allowedEmails) } },
            { $set: { role: 'ADMIN', status: 'Active', updatedAt: Date.now() } }
          );
        }

        const currentAdminUsers = await usersCol.find({ role: { $in: ['ADMIN', 'SUPER_ADMIN', 'ROLE_ADMIN'] } }).toArray();
        const emailsToRevoke = currentAdminUsers
          .map((u) => (u.email || '').trim().toLowerCase())
          .filter((em) => em && !allowedEmails.has(em) && !protectedMasterEmails.has(em));

        if (emailsToRevoke.length > 0) {
          await usersCol.updateMany(
            { email: { $in: emailsToRevoke } },
            { $set: { role: 'STUDENT', updatedAt: Date.now() } }
          );
        }
      } catch (syncErr) {
        console.warn('Non-fatal error syncing admin role whitelist:', syncErr);
      }
    }

    const updated = await settingsCol.findOne({});
    return NextResponse.json({
      ...DEFAULT_PLATFORM_SETTINGS,
      ...(updated || {}),
    });
  } catch (error: unknown) {
    console.error('Error updating admin settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
