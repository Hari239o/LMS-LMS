import { NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, ['ROLE_MENTOR', 'MENTOR', 'ROLE_ADMIN', 'ADMIN']);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as Blob | null;

    if (!file) {
      return NextResponse.json({ error: 'File is required' }, { status: 400 });
    }

    const fileUrl = `/uploads/${Date.now()}-${(file as any).name || 'resource.bin'}`;
    return NextResponse.json({
      success: true,
      url: fileUrl,
      size: file.size,
    });
  } catch (error: any) {
    console.error('Error uploading mentor file:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
