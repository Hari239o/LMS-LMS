import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');

  if (!code) {
    return new Response(
      `<html><body><h1>Authentication Failed</h1><p>No authorization code provided.</p></body></html>`,
      { headers: { 'Content-Type': 'text/html' }, status: 400 }
    );
  }

  return new Response(
    `<html><body style='font-family: sans-serif; text-align: center; margin-top: 100px;'>
      <h1 style='color: #115E59;'>Successfully authenticated with Google Drive!</h1>
      <p>You can now close this tab and record videos. They will save to your Google Drive!</p>
      <script>setTimeout(() => window.close(), 4000);</script>
    </body></html>`,
    { headers: { 'Content-Type': 'text/html' }, status: 200 }
  );
}
