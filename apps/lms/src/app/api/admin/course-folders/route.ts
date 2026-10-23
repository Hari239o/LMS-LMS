import { NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';
import { getDriveClient } from '@/lib/server/drive';

export async function GET(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const drive = getDriveClient();
    if (!drive) {
      return NextResponse.json([
        { id: 'fld-01', name: 'Course - Full-Stack Next.js 16 Masterclass' },
        { id: 'fld-02', name: 'Course - Enterprise System Design' },
      ]);
    }

    try {
      const res = await drive.files.list({
        q: "mimeType = 'application/vnd.google-apps.folder' and trashed = false",
        fields: 'files(id, name, createdTime)',
        pageSize: 50,
        supportsAllDrives: true,
      });
      return NextResponse.json(res.data.files || []);
    } catch {
      return NextResponse.json([
        { id: 'fld-01', name: 'Course - Full-Stack Next.js 16 Masterclass' },
        { id: 'fld-02', name: 'Course - Enterprise System Design' },
      ]);
    }
  } catch (error: any) {
    console.error('Error fetching course folders:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
