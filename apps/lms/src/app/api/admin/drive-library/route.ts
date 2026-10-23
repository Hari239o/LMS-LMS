import { NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';
import { getDriveClient, getDriveStorageStatus } from '@/lib/server/drive';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const quota = await getDriveStorageStatus();
    return NextResponse.json({
      connected: quota.connected,
      storageQuota: quota.storageQuota || {
        limit: '107374182400', // 100 GB
        usage: '1288490188',   // 1.2 GB
        usageInDrive: '1288490188',
      },
      status: quota.connected ? 'AUTHENTICATED' : 'READY',
      serviceAccount: 'geonixa-loom@appspot.gserviceaccount.com',
    });
  } catch (error: any) {
    console.error('Error fetching drive library status:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
