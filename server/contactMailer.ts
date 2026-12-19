import type { Request, Response } from 'express';
import nodemailer from 'nodemailer';

const DEFAULT_RECIPIENT_EMAIL = 'ranjithjunnu64@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Simple in-memory per-IP rate limiter (max 5 submissions per 15 minutes)
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (bucket.count >= RATE_MAX_REQUESTS) {
    return true;
  }
  bucket.count += 1;
  return false;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripLineBreaks(raw: string): string {
  return raw.replace(/[\r\n]+/g, ' ').trim();
}

function normalizeSmtpPass(rawPass: string, smtpHost: string): string {
  const trimmed = rawPass.trim();
  // Google displays 16-char App Passwords in four 4-letter groups ("xxxx xxxx xxxx xxxx")
  if (smtpHost === 'smtp.gmail.com' && /^[a-zA-Z]{4}(?:\s+[a-zA-Z]{4}){3}$/.test(trimmed)) {
    return trimmed.replace(/\s+/g, '');
  }
  return trimmed;
}

function classifySmtpError(err: unknown): 'auth_failed' | 'connection_failed' {
  if (!err || typeof err !== 'object') return 'connection_failed';
  const e = err as { code?: string; responseCode?: number; message?: string };
  if (
    e.code === 'EAUTH' ||
    e.responseCode === 535 ||
    e.responseCode === 534 ||
    (typeof e.message === 'string' &&
      /Invalid login|Username and Password not accepted|Authentication failed|Application-specific password/i.test(
        e.message
      ))
  ) {
    return 'auth_failed';
  }
  return 'connection_failed';
}

function createSmtpTransporter(smtpUser: string, smtpPass: string, smtpHost: string, smtpPort: number) {
  return nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 7000,
    auth: {
      user: smtpUser,
      pass: normalizeSmtpPass(smtpPass, smtpHost),
    },
  });
}

export async function handleContactStatus(_req: Request, res: Response) {
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    try {
      const checkRes = await fetch('https://api.resend.com/domains', {
        method: 'GET',
        headers: { Authorization: `Bearer ${resendApiKey}` },
        signal: AbortSignal.timeout(5000),
      });

      if (checkRes.ok) {
        return res.json({
          configured: true,
          provider: 'resend',
          verified: true,
          scope: 'full_access',
        });
      }

      const bodyText = await checkRes.text();
      if (checkRes.status === 401 && /restricted_api_key|only send emails/i.test(bodyText)) {
        return res.json({
          configured: true,
          provider: 'resend',
          verified: true,
          scope: 'sending_only',
        });
      }

      return res.json({
        configured: true,
        provider: 'resend',
        verified: false,
        reason: checkRes.status === 401 || checkRes.status === 403 ? 'auth_failed' : 'api_error',
        httpStatus: checkRes.status,
      });
    } catch {
      return res.json({
        configured: true,
        provider: 'resend',
        verified: false,
        reason: 'connection_failed',
      });
    }
  }

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (!smtpUser || !smtpPass) {
    return res.json({
      configured: false,
      provider: 'none',
      verified: false,
      reason: 'not_configured',
    });
  }

  try {
    const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    const smtpPort = parseInt(process.env.SMTP_PORT || '465', 10);
    const transporter = createSmtpTransporter(smtpUser, smtpPass, smtpHost, smtpPort);
    await transporter.verify();
    return res.json({
      configured: true,
      provider: 'smtp',
      verified: true,
    });
  } catch (err) {
    const reason = classifySmtpError(err);
    console.error('SMTP verification failed:', reason);
    return res.json({
      configured: true,
      provider: 'smtp',
      verified: false,
      reason,
    });
  }
}

export async function handleContactEmail(req: Request, res: Response) {
  const clientIp =
    (typeof req.headers['x-forwarded-for'] === 'string'
      ? req.headers['x-forwarded-for'].split(',')[0]?.trim()
      : undefined) ||
    req.ip ||
    'unknown';

  if (isRateLimited(clientIp)) {
    return res.status(429).json({
      sent: false,
      error: 'Too many messages sent recently. Please try again in a few minutes.',
    });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const rawName = typeof body.name === 'string' ? stripLineBreaks(body.name) : '';
  const rawEmail = typeof body.email === 'string' ? stripLineBreaks(body.email) : '';
  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
  const rawTopics = Array.isArray(body.topics)
    ? body.topics
        .filter((t: unknown): t is string => typeof t === 'string')
        .map((t: string) => stripLineBreaks(t).slice(0, 100))
        .filter(Boolean)
        .slice(0, 10)
    : [];

  if (!rawName || rawName.length > 120) {
    return res.status(400).json({ sent: false, error: 'Please enter a valid name.' });
  }
  if (!rawEmail || rawEmail.length > 254 || !EMAIL_REGEX.test(rawEmail)) {
    return res.status(400).json({ sent: false, error: 'Please enter a valid email address.' });
  }
  if (!rawMessage || rawMessage.length > 5000) {
    return res.status(400).json({
      sent: false,
      error: 'Please enter a message (up to 5,000 characters).',
    });
  }

  const recipientEmail = (process.env.CONTACT_RECIPIENT_EMAIL || DEFAULT_RECIPIENT_EMAIL).trim();
  const topicsLabel = rawTopics.length > 0 ? rawTopics.join(', ') : 'General Inquiry';
  const subject = `[Portfolio Inquiry] ${topicsLabel} — ${rawName}`;

  const plainText = [
    `New portfolio inquiry received`,
    ``,
    `Name: ${rawName}`,
    `Reply-To Email: ${rawEmail}`,
    `Topics: ${topicsLabel}`,
    ``,
    `Message:`,
    rawMessage,
  ].join('\n');

  const safeHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #F7F3EB; color: #111111; border: 1px solid #e5dfd3; border-radius: 12px;">
      <p style="font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: #D95D39; font-weight: 700; margin: 0 0 8px;">Portfolio Inquiry</p>
      <h2 style="margin: 0 0 18px; font-size: 20px; color: #111111;">Message from ${escapeHtml(rawName)}</h2>
      <div style="background: #FFFFFF; border: 1px solid #e8e2d7; border-radius: 10px; padding: 16px; margin-bottom: 16px;">
        <p style="margin: 0 0 6px; font-size: 13px;"><strong>From:</strong> ${escapeHtml(rawName)} (&lt;${escapeHtml(rawEmail)}&gt;)</p>
        <p style="margin: 0 0 12px; font-size: 13px;"><strong>Topics:</strong> ${escapeHtml(topicsLabel)}</p>
        <hr style="border: 0; border-top: 1px solid #eee8dd; margin: 12px 0;" />
        <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(rawMessage)}</p>
      </div>
      <p style="font-size: 12px; color: #666; margin: 0;">Hit reply to respond directly to ${escapeHtml(rawEmail)}.</p>
    </div>
  `;

  // Provider 1: Resend API (when RESEND_API_KEY is configured)
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  let resendFailed = false;
  if (resendApiKey) {
    try {
      const fromAddress =
        process.env.RESEND_FROM_EMAIL?.trim() || 'Portfolio Contact <onboarding@resend.dev>';
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(6000),
        body: JSON.stringify({
          from: fromAddress,
          to: [recipientEmail],
          reply_to: rawEmail,
          subject,
          text: plainText,
          html: safeHtml,
        }),
      });

      if (resendRes.ok) {
        return res.json({ sent: true, provider: 'resend' });
      }

      const errBody = await resendRes.text();
      console.error('Resend API delivery failed, trying backup:', resendRes.status, errBody);
      resendFailed = true;
    } catch (err) {
      console.error('Resend request failed, trying backup:', err);
      resendFailed = true;
    }
  }

  // Provider 2: Authenticated SMTP via Nodemailer (automatic backup when configured)
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpUser && smtpPass) {
    try {
      const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
      const smtpPort = parseInt(process.env.SMTP_PORT || '465', 10);
      const transporter = createSmtpTransporter(smtpUser, smtpPass, smtpHost, smtpPort);

      await transporter.sendMail({
        from: `"${rawName} (Portfolio)" <${smtpUser}>`,
        to: recipientEmail,
        replyTo: rawEmail,
        subject,
        text: plainText,
        html: safeHtml,
      });

      return res.json({ sent: true, provider: 'smtp', fallbackUsed: resendFailed });
    } catch (err) {
      const errorCode = classifySmtpError(err);
      console.error('SMTP email delivery failed:', errorCode, err);
      return res.status(502).json({
        sent: false,
        reason: 'provider_failed',
        errorCode,
        error:
          errorCode === 'auth_failed'
            ? 'SMTP authentication failed. Check SMTP_USER and App Password (SMTP_PASS).'
            : 'SMTP server could not deliver the message.',
      });
    }
  }

  if (resendFailed) {
    return res.status(502).json({
      sent: false,
      reason: 'provider_failed',
      error: 'Email service could not deliver the message.',
    });
  }

  // No server-side email credentials configured yet
  return res.status(200).json({
    sent: false,
    reason: 'not_configured',
  });
}
