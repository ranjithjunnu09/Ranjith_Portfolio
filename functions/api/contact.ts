interface ContactEnv {
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  CONTACT_RECIPIENT_EMAIL?: string;
}

interface PagesContext {
  request: Request;
  env: ContactEnv;
}

const DEFAULT_RECIPIENT_EMAIL = 'ranjithjunnu64@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Best-effort per-isolate rate limiter (max 5 submissions per 15 minutes per IP)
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

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;

  const clientIp =
    request.headers.get('CF-Connecting-IP')?.trim() ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown';

  if (isRateLimited(clientIp)) {
    return jsonResponse(
      {
        sent: false,
        error: 'Too many messages sent recently. Please try again in a few minutes.',
      },
      429
    );
  }

  let body: Record<string, unknown> = {};
  try {
    const parsed = await request.json();
    if (parsed && typeof parsed === 'object') {
      body = parsed as Record<string, unknown>;
    }
  } catch {
    return jsonResponse({ sent: false, error: 'Invalid request body.' }, 400);
  }

  const rawName = typeof body.name === 'string' ? stripLineBreaks(body.name) : '';
  const rawEmail = typeof body.email === 'string' ? stripLineBreaks(body.email) : '';
  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
  const rawTopics = Array.isArray(body.topics)
    ? body.topics
        .filter((t): t is string => typeof t === 'string')
        .map((t) => stripLineBreaks(t).slice(0, 100))
        .filter(Boolean)
        .slice(0, 10)
    : [];

  if (!rawName || rawName.length > 120) {
    return jsonResponse({ sent: false, error: 'Please enter a valid name.' }, 400);
  }
  if (!rawEmail || rawEmail.length > 254 || !EMAIL_REGEX.test(rawEmail)) {
    return jsonResponse({ sent: false, error: 'Please enter a valid email address.' }, 400);
  }
  if (!rawMessage || rawMessage.length > 5000) {
    return jsonResponse(
      { sent: false, error: 'Please enter a message (up to 5,000 characters).' },
      400
    );
  }

  const resendApiKey = env.RESEND_API_KEY?.trim();
  if (!resendApiKey) {
    // Signals the frontend to use its built-in FormSubmit / mailto fallback gracefully
    return jsonResponse({ sent: false, reason: 'not_configured' }, 200);
  }

  const recipientEmail = (env.CONTACT_RECIPIENT_EMAIL || DEFAULT_RECIPIENT_EMAIL).trim();
  const fromAddress =
    env.RESEND_FROM_EMAIL?.trim() || 'Portfolio Contact <onboarding@resend.dev>';
  const topicsLabel = rawTopics.length > 0 ? rawTopics.join(', ') : 'General Inquiry';
  const subject = `[Portfolio Inquiry] ${topicsLabel} — ${rawName}`;

  const plainText = [
    'New portfolio inquiry received',
    '',
    `Name: ${rawName}`,
    `Reply-To Email: ${rawEmail}`,
    `Topics: ${topicsLabel}`,
    '',
    'Message:',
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

  try {
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [recipientEmail],
        reply_to: rawEmail,
        subject,
        text: plainText,
        html: safeHtml,
      }),
    });

    if (!resendRes.ok) {
      const errBody = await resendRes.text();
      console.error('Resend API delivery failed:', resendRes.status, errBody);
      return jsonResponse(
        {
          sent: false,
          reason: 'provider_failed',
          error: 'Email service rejected the delivery request.',
        },
        502
      );
    }

    return jsonResponse({ sent: true, provider: 'resend' });
  } catch (err) {
    console.error('Resend request failed:', err);
    return jsonResponse(
      {
        sent: false,
        reason: 'provider_failed',
        error: 'Unable to reach email delivery provider.',
      },
      502
    );
  }
}
