import { NextResponse } from 'next/server';
import { getCollection } from '@/lib/server/db';
import fs from 'fs';
import path from 'path';

const MIME_TYPES: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.zip': 'application/zip',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

export async function GET(
  req: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: segments } = await params;
    if (!segments || segments.length === 0) {
      return NextResponse.json({ error: 'File path required' }, { status: 400 });
    }

    // Sanitize path cleanly with canonical boundary enforcement to prevent directory traversal
    const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
    const safeSegments = segments.map((s) => s.replace(/[^a-zA-Z0-9._-]/g, '_'));
    const fullFilePath = path.resolve(uploadsRoot, ...safeSegments);
    if (!fullFilePath.startsWith(uploadsRoot + path.sep) && fullFilePath !== uploadsRoot) {
      return NextResponse.json({ error: 'Invalid file path' }, { status: 400 });
    }
    const safePath = safeSegments.join('/');

    const SAFE_INLINE_EXTENSIONS = new Set(['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.txt']);

    if (!fs.existsSync(fullFilePath)) {
      // Fallback to MongoDB stored uploads (for Vercel Serverless deployments)
      const safeName = path.basename(safePath);
      const uploadsCol = await getCollection<{
        safeName: string;
        fileName: string;
        mimeType?: string;
        size?: number;
        dataBase64: string;
      }>('uploads');
      const stored = await uploadsCol.findOne({ safeName });
      if (!stored || !stored.dataBase64) {
        return NextResponse.json({ error: 'File not found' }, { status: 404 });
      }
      const buffer = Buffer.from(stored.dataBase64, 'base64');
      const ext = path.extname(safeName).toLowerCase();
      const contentType = MIME_TYPES[ext] || stored.mimeType || 'application/octet-stream';
      const displayFileName = (stored.fileName || safeName).replace(/["\r\n\\]/g, '_');
      const disposition = SAFE_INLINE_EXTENSIONS.has(ext) ? 'inline' : 'attachment';
      return new Response(buffer, {
        status: 200,
        headers: {
          'Content-Type': contentType,
          'Content-Length': buffer.length.toString(),
          'Content-Disposition': `${disposition}; filename="${displayFileName}"`,
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "default-src 'none'; sandbox",
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }

    const stat = await fs.promises.stat(fullFilePath);
    if (!stat.isFile()) {
      return NextResponse.json({ error: 'Not a file' }, { status: 400 });
    }

    const ext = path.extname(fullFilePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const fileName = path.basename(fullFilePath).replace(/["\r\n\\]/g, '_');
    const disposition = SAFE_INLINE_EXTENSIONS.has(ext) ? 'inline' : 'attachment';

    const fileStream = fs.createReadStream(fullFilePath);

    const webStream = new ReadableStream({
      start(controller) {
        fileStream.on('data', (chunk) => controller.enqueue(chunk));
        fileStream.on('end', () => controller.close());
        fileStream.on('error', (err) => controller.error(err));
      },
      cancel() {
        fileStream.destroy();
      },
    });

    return new Response(webStream, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': stat.size.toString(),
        'Content-Disposition': `${disposition}; filename="${fileName}"`,
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; sandbox",
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Error serving uploaded file:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
