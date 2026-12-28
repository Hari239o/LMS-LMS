import nodemailer from 'nodemailer';
import { getCollection } from './db';
import { SystemSettings } from './types';

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

function normalizePass(host: string, rawPass: string): string {
  const trimmed = rawPass.trim();
  if (host.toLowerCase().includes('gmail')) {
    const compact = trimmed.replace(/\s+/g, '');
    if (compact.length === 16) return compact;
  }
  return trimmed;
}

/**
 * Resolve SMTP settings from environment variables first, falling back to
 * Gmail credentials or MongoDB system_settings if configured.
 */
export async function resolveSmtpConfig(): Promise<SmtpConfig | null> {
  const envHost = process.env.SMTP_HOST?.trim();
  const envUser = (process.env.SMTP_USER || process.env.GMAIL_USER || '').trim();
  const envPass = (process.env.SMTP_PASS || process.env.GMAIL_PASS || '').trim();
  const envPort = Number(process.env.SMTP_PORT || 0);
  const envSecure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === 'true'
      : envPort === 465 || (!envHost && Boolean(envUser));
  const envFrom = (process.env.SMTP_FROM || process.env.MAIL_FROM || envUser).trim();

  if (envUser && envPass) {
    const host = envHost || 'smtp.gmail.com';
    const port = envPort > 0 ? envPort : envSecure ? 465 : 587;
    return {
      host,
      port,
      secure: port === 465 ? true : envSecure,
      user: envUser,
      pass: normalizePass(host, envPass),
      from: envFrom.includes('<') ? envFrom : `GEONIXA Academy <${envFrom}>`,
    };
  }

  try {
    const settingsCol = await getCollection<SystemSettings & { smtpPass?: string }>('system_settings');
    const settings = await settingsCol.findOne({});
    const dbHost = settings?.smtpHost?.trim();
    const dbUser = settings?.smtpUser?.trim();
    const dbPass = (settings?.smtpPass || process.env.SMTP_PASS || process.env.GMAIL_PASS || '').trim();
    const dbPort = Number(settings?.smtpPort || 587);
    const dbFrom = (settings?.smtpFromEmail || dbUser || 'noreply@geonixa.com').trim();

    if (dbHost && dbUser && dbPass) {
      return {
        host: dbHost,
        port: dbPort,
        secure: dbPort === 465,
        user: dbUser,
        pass: normalizePass(dbHost, dbPass),
        from: dbFrom.includes('<') ? dbFrom : `GEONIXA Academy <${dbFrom}>`,
      };
    }
  } catch (err) {
    console.warn('[mailer] Failed to read SMTP config from system_settings:', err);
  }

  return null;
}

export async function sendPasswordResetCodeEmail(
  toEmail: string,
  code: string,
  recipientName?: string
): Promise<void> {
  const config = await resolveSmtpConfig();
  if (!config) {
    throw new Error('SMTP email service is not configured yet. Please configure SMTP credentials.');
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });

  const safeName = (recipientName || 'Learner').replace(/[<>]/g, '');
  const subject = `${code} is your GEONIXA password reset code`;

  const text = [
    `Hi ${safeName},`,
    '',
    `We received a request to reset your GEONIXA Academy password.`,
    `Your 6-digit verification code is: ${code}`,
    '',
    `This code expires in 10 minutes. Enter it on the password reset page to create a new password.`,
    '',
    `If you did not request this, you can safely ignore this email.`,
    '',
    '— GEONIXA Academy',
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#F8FAFC; padding:32px 16px; color:#0F172A;">
      <div style="max-width:480px; margin:0 auto; background:#FFFFFF; border:1px solid #E2E8F0; border-radius:20px; padding:32px; box-shadow:0 8px 24px rgba(15,23,42,0.06);">
        <div style="text-align:center; margin-bottom:24px;">
          <span style="display:inline-block; background:#FFF4ED; color:#FF5500; border:1px solid #FFD6BF; font-size:11px; font-weight:800; letter-spacing:0.08em; padding:6px 14px; border-radius:999px; text-transform:uppercase;">
            GEONIXA Academy Security
          </span>
          <h1 style="margin:16px 0 8px; font-size:22px; font-weight:800; color:#0F172A;">Password Reset Verification</h1>
          <p style="margin:0; font-size:14px; color:#475569; line-height:1.5;">
            Hi ${safeName}, use the verification code below to recreate your account password.
          </p>
        </div>

        <div style="background:#F8FAFC; border:1.5px dashed #CBD5E1; border-radius:16px; padding:20px; text-align:center; margin:24px 0;">
          <div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.1em; color:#64748B; margin-bottom:8px;">
            Your 6-Digit Verification Code
          </div>
          <div style="font-size:34px; font-weight:900; letter-spacing:0.25em; color:#FF5500; font-family:monospace;">
            ${code}
          </div>
          <div style="font-size:12px; color:#64748B; margin-top:10px;">
            Valid for <strong>10 minutes</strong>
          </div>
        </div>

        <p style="margin:0 0 12px; font-size:13px; color:#475569; line-height:1.6;">
          Enter this code on the GEONIXA password recovery page, then choose your new password.
        </p>
        <p style="margin:0; font-size:12px; color:#94A3B8; line-height:1.5;">
          If you didn't request a password reset, no action is needed and your account remains secure.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: config.from,
    to: toEmail,
    subject,
    text,
    html,
  });
}
