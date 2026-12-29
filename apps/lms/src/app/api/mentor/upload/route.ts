import { NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/server/auth';
import { enforceRbacPermission } from '@/lib/server/rbac';
import { getCollection } from '@/lib/server/db';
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

    const roleUpper = String(authResult.user.role || '').toUpperCase();
    const permId = roleUpper.includes('STUDENT') ? 'p9' : 'p3';
    const rbacDenied = await enforceRbacPermission(authResult.user, permId);
    if (rbacDenied) return rbacDenied;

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

    if (fileBuffer.length > 15 * 1024 * 1024) {
      return NextResponse.json({ error: 'File exceeds maximum allowed size of 15MB' }, { status: 413 });
    }

    const cleanName = path.basename(originalName).replace(/[^a-zA-Z0-9._-]/g, '_');
    const safeName = `${Date.now()}-${cleanName}`;
    const ext = path.extname(cleanName).toLowerCase();
    const ALLOWED_EXTENSIONS = new Set(['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.txt', '.doc', '.docx', '.zip']);
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Allowed formats: PDF, PNG, JPG, WEBP, GIF, TXT, DOC, DOCX, ZIP.' },
        { status: 400 }
      );
    }

    const mimeType =
      ext === '.pdf'
        ? 'application/pdf'
        : ext === '.png'
          ? 'image/png'
          : ext === '.jpg' || ext === '.jpeg'
            ? 'image/jpeg'
            : ext === '.webp'
              ? 'image/webp'
              : ext === '.gif'
                ? 'image/gif'
                : ext === '.txt'
                  ? 'text/plain'
                  : 'application/octet-stream';

    // Persist in MongoDB so uploads survive Vercel Serverless stateless lambdas
    if (fileBuffer.length <= 12 * 1024 * 1024) {
      const uploadsCol = await getCollection<{
        safeName: string;
        fileName: string;
        mimeType: string;
        size: number;
        dataBase64: string;
        createdAt: number;
      }>('uploads');
      await uploadsCol.insertOne({
        safeName,
        fileName: originalName,
        mimeType,
        size: fileSize || fileBuffer.length,
        dataBase64: fileBuffer.toString('base64'),
        createdAt: Date.now(),
      });
    }

    // Best-effort local disk cache for local dev (fails silently on read-only serverless FS)
    try {
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      const filePath = path.join(uploadsDir, safeName);
      await fs.promises.writeFile(filePath, fileBuffer);
    } catch {
      // Read-only filesystem (e.g. Vercel Serverless) — served directly from MongoDB
    }

    const fileUrl = `/uploads/${safeName}`;

    return NextResponse.json({
      success: true,
      url: fileUrl,
      fileName: originalName,
      size: fileSize || fileBuffer.length,
    });
  } catch (error: unknown) {
    console.error('Error uploading file:', error);
    const msg = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

