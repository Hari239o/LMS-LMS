import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';

let driveClient: any = null;

function getServiceAccountCredentials(): any {
  // Check environment variable first
  if (process.env.GOOGLE_SERVICE_ACCOUNT_KEY) {
    try {
      const parsed = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY);
      return parsed;
    } catch {
      // try base64 decode
      try {
        const decoded = Buffer.from(process.env.GOOGLE_SERVICE_ACCOUNT_KEY, 'base64').toString('utf-8');
        return JSON.parse(decoded);
      } catch (e) {
        console.error('Failed to parse GOOGLE_SERVICE_ACCOUNT_KEY env var', e);
      }
    }
  }

  // Look for service account json files on disk
  const possiblePaths = [
    path.resolve(process.cwd(), 'geonixa-loom-1acdad37ffd0.json'),
    path.resolve(process.cwd(), '../../geonixa-loom-1acdad37ffd0.json'),
    path.resolve(process.cwd(), '../geonixa-loom-1acdad37ffd0.json'),
    'd:/PROJECTS/Geonixa LOOM/geonixa-loom-1acdad37ffd0.json',
  ];

  for (const p of possiblePaths) {
    if (fs.existsSync(/*turbopackIgnore: true*/ p)) {
      try {
        const content = fs.readFileSync(/*turbopackIgnore: true*/ p, 'utf-8');
        return JSON.parse(content);
      } catch {
        // continue
      }
    }
  }

  return null;
}

export function getDriveClient(): any {
  if (driveClient) return driveClient;

  const credentials = getServiceAccountCredentials();
  if (!credentials) {
    console.warn('Google Drive Service Account credentials not found.');
    return null;
  }

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/drive'],
  });

  driveClient = google.drive({ version: 'v3', auth });
  return driveClient;
}

/**
 * Creates a resumable upload session on Google Drive.
 * This returns the direct upload URL that the browser can stream video chunks directly to,
 * bypassing Vercel body size limits!
 */
export async function createResumableUploadSession(params: {
  title: string;
  mimeType?: string;
  folderId?: string;
  size?: number;
}): Promise<{ uploadUrl: string } | null> {
  const credentials = getServiceAccountCredentials();
  if (!credentials) return null;

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/drive'],
  });

  const client = await auth.getClient();
  const tokenResponse = await client.getAccessToken();
  const token = tokenResponse.token;

  if (!token) {
    throw new Error('Failed to acquire Google Drive access token');
  }

  const metadata: any = {
    name: params.title || `Recording-${Date.now()}.webm`,
    mimeType: params.mimeType || 'video/webm',
  };

  const defaultFolder = process.env.DRIVE_DEFAULT_FOLDER_ID || params.folderId;
  if (defaultFolder) {
    metadata.parents = [defaultFolder];
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json; charset=UTF-8',
    'X-Upload-Content-Type': params.mimeType || 'video/webm',
  };

  if (params.size) {
    headers['X-Upload-Content-Length'] = params.size.toString();
  }

  const response = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true',
    {
      method: 'POST',
      headers,
      body: JSON.stringify(metadata),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Google Drive session creation error:', errorText);
    throw new Error(`Google Drive API error: ${response.status} ${errorText}`);
  }

  const uploadUrl = response.headers.get('location');
  if (!uploadUrl) {
    throw new Error('Google Drive did not return a resumable upload location header');
  }

  return { uploadUrl };
}

/**
 * Get file details by fileId from Google Drive
 */
export async function getFileMetadata(fileId: string) {
  const drive = getDriveClient();
  if (!drive) return null;

  try {
    const res = await drive.files.get({
      fileId,
      fields: 'id, name, mimeType, size, webViewLink, webContentLink, createdTime, thumbnailLink',
      supportsAllDrives: true,
    });
    return res.data;
  } catch (error: any) {
    console.error(`Failed to get Google Drive file ${fileId}:`, error?.message);
    return null;
  }
}

/**
 * Delete a file from Google Drive
 */
export async function deleteDriveFile(fileId: string): Promise<boolean> {
  const drive = getDriveClient();
  if (!drive) return false;

  try {
    await drive.files.delete({
      fileId,
      supportsAllDrives: true,
    });
    return true;
  } catch (error: any) {
    console.error(`Failed to delete Google Drive file ${fileId}:`, error?.message);
    return false;
  }
}

/**
 * Create a folder in Google Drive
 */
export async function createDriveFolder(name: string, parentId?: string): Promise<string | null> {
  const drive = getDriveClient();
  if (!drive) return null;

  try {
    const metadata: any = {
      name,
      mimeType: 'application/vnd.google-apps.folder',
    };
    if (parentId) {
      metadata.parents = [parentId];
    }

    const res = await drive.files.create({
      requestBody: metadata,
      fields: 'id',
      supportsAllDrives: true,
    });
    return res.data.id || null;
  } catch (error: any) {
    console.error('Failed to create Drive folder:', error?.message);
    return null;
  }
}

/**
 * Get Google Drive storage quota
 */
export async function getDriveStorageStatus(): Promise<any> {
  const drive = getDriveClient();
  if (!drive) return { connected: false, message: 'Google Drive credentials unavailable' };

  try {
    const res = await drive.about.get({
      fields: 'storageQuota, user',
    });
    return {
      connected: true,
      storageQuota: res.data.storageQuota,
      user: res.data.user,
    };
  } catch (error: any) {
    return {
      connected: false,
      error: error?.message,
    };
  }
}
