import { NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';
import fs from 'fs';
import path from 'path';

export async function POST(req: Request) {
  try {
    const authResult = await authenticateRequest(req, [
      'ROLE_MENTOR',
      'MENTOR',
      'ROLE_ADMIN',
      'ADMIN',
      'STUDENT',
      'ROLE_STUDENT',
    ]);
    if (!authResult.authenticated || !authResult.user) {
      return NextResponse.json({ error: authResult.error || 'Forbidden' }, { status: 403 });
    }

    const contentType = req.headers.get('content-type') || '';
    let fileBuffer: Buffer | null = null;
    let originalName = 'document.pdf';
    let fileSize = 0;

    if (contentType.includes('multipart/form-data') || contentType.includes('application/x-www-form-urlencoded')) {
      const formData = await req.formData();
      const file = formData.get('file') as Blob | null;

      if (!file) {
        return NextResponse.json({ error: 'File is required' }, { status: 400 });
      }

      originalName = file instanceof File ? file.name : (formData.get('fileName') as string) || 'document.pdf';
      fileSize = file.size;
      fileBuffer = Buffer.from(await file.arrayBuffer());
    } else if (contentType.includes('application/json')) {
      const body = await req.json();
      if (body.fileBase64) {
        fileBuffer = Buffer.from(body.fileBase64.replace(/^data:[^;]+;base64,/, ''), 'base64');
        originalName = body.fileName || 'document.pdf';
        fileSize = fileBuffer.length;
      } else {
        return NextResponse.json({ error: 'File data is required in JSON payload' }, { status: 400 });
      }
    } else {
      // Fallback: try formData first, then raw arrayBuffer
      try {
        const formData = await req.formData();
        const file = formData.get('file') as Blob | null;
        if (file) {
          originalName = file instanceof File ? file.name : 'document.pdf';
          fileSize = file.size;
          fileBuffer = Buffer.from(await file.arrayBuffer());
        }
      } catch {
        const arrayBuf = await req.arrayBuffer();
        if (arrayBuf.byteLength > 0) {
          fileBuffer = Buffer.from(arrayBuf);
          fileSize = fileBuffer.length;
        }
      }
    }

    if (!fileBuffer || fileBuffer.length === 0) {
      return NextResponse.json({ error: 'No file received or file is empty' }, { status: 400 });
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const cleanName = originalName.replace(/[^a-zA-Z0-9.-]/g, '_');
    const safeName = `${Date.now()}-${cleanName}`;
    const filePath = path.join(uploadsDir, safeName);

    await fs.promises.writeFile(filePath, fileBuffer);

    const fileUrl = `/uploads/${safeName}`;

    return NextResponse.json({
      success: true,
      url: fileUrl,
      fileName: originalName,
      size: fileSize,
    });
  } catch (error: unknown) {
    console.error('Error uploading file:', error);
    const msg = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

