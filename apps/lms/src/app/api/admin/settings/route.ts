import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import { authenticateRequest } from '@/lib/server/auth';
import { SystemSettings } from '@/lib/server/types';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const settingsCol = await getCollection<SystemSettings>('system_settings');
    const settings = await settingsCol.findOne({});

    return NextResponse.json(
      settings || {
        driveRootFolderId: process.env.DRIVE_DEFAULT_FOLDER_ID || '',
        maxVideoSizeMb: 500,
        allowPublicSharing: true,
        platformName: 'Geonixa Enterprise',
      }
    );
  } catch (error: any) {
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
    const updated = await settingsCol.findOne({});

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error('Error updating admin settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
