import type { IncomingMessage } from 'node:http';
import nodemailer from 'nodemailer';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const MAX_BODY_BYTES = 16 * 1024;

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
  website?: unknown; // Honeypot
}

interface RateBucket {
  count: number;
  resetAt: number;
}

export interface ApiRequest extends IncomingMessage {
  body?: unknown;
  ip?: string;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string | string[]) => void;
  end: (chunk?: string) => void;
}

const rateLimitMap = new Map<string, RateBucket>();

function getNotifyEmail(): string {
  return (process.env.CONTACT_NOTIFY_EMAIL || 'shirkesid125@gmail.com').trim();
}

function getClientIp(req: ApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const bucket = rateLimitMap.get(ip);

  if (!bucket || now > bucket.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }

  if (bucket.count >= RATE_MAX_REQUESTS) {
    return true;
  }

  bucket.count += 1;
  return false;
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildHtmlNotification(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): string {
  const safeName = escapeHtml(params.name);
  const safeEmail = escapeHtml(params.email);
  const safeSubject = escapeHtml(params.subject);
  const safeMessage = escapeHtml(params.message).replace(/\n/g, '<br />');

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0b1224; color: #e2e8f0; border: 1px solid #1e293b; border-radius: 12px; padding: 24px;">
      <p style="margin: 0 0 8px; font-size: 12px; color: #22d3ee; text-transform: uppercase; letter-spacing: 0.08em;">Portfolio Contact Notification</p>
      <h2 style="margin: 0 0 18px; font-size: 20px; color: #ffffff;">New Message from ${safeName}</h2>
      <div style="background: #050812; border: 1px solid #1e293b; border-radius: 8px; padding: 16px; margin-bottom: 18px;">
        <p style="margin: 0 0 8px; font-size: 14px;"><strong style="color: #94a3b8;">From:</strong> ${safeName} (${safeEmail})</p>
        <p style="margin: 0 0 8px; font-size: 14px;"><strong style="color: #94a3b8;">Subject:</strong> ${safeSubject}</p>
        <p style="margin: 12px 0 4px; font-size: 13px; color: #94a3b8;"><strong>Message:</strong></p>
        <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #f1f5f9;">${safeMessage}</p>
      </div>
      <p style="margin: 0; font-size: 12px; color: #94a3b8;">You can reply directly to this email to respond to ${safeName}.</p>
    </div>
  `.trim();
}

async function readParsedBody(req: ApiRequest): Promise<ContactPayload | null> {
  if (req.body && typeof req.body === 'object') {
    return req.body as ContactPayload;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as ContactPayload;
    } catch {
      return null;
    }
  }

  return await new Promise<ContactPayload | null>((resolve) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk: Buffer | string) => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        settled = true;
        resolve(null);
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? (JSON.parse(raw) as ContactPayload) : {});
      } catch {
        resolve(null);
      }
    });

    req.on('error', () => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    });
  });
}

async function sendViaResend(
  notifyEmail: string,
  params: { name: string; email: string; subject: string; message: string }
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL?.trim() || 'Portfolio Connect <onboarding@resend.dev>',
      to: [notifyEmail],
      reply_to: params.email,
      subject: `[Portfolio] ${params.subject}`,
      html: buildHtmlNotification(params),
      text: `New message from ${params.name} (${params.email})\nSubject: ${params.subject}\n\n${params.message}`,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Resend failed (${res.status}): ${errText}`);
  }
  return true;
}

async function sendViaSmtp(
  notifyEmail: string,
  params: { name: string; email: string; subject: string; message: string }
): Promise<boolean> {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!user || !pass) return false;

  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 465;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `"Portfolio Contact" <${user}>`,
    to: notifyEmail,
    replyTo: `${params.name} <${params.email}>`,
    subject: `[Portfolio] ${params.subject}`,
    text: `New message from ${params.name} (${params.email})\nSubject: ${params.subject}\n\n${params.message}`,
    html: buildHtmlNotification(params),
  });

  return true;
}

async function sendViaFormSubmitRelay(
  req: ApiRequest,
  notifyEmail: string,
  params: { name: string; email: string; subject: string; message: string }
): Promise<boolean> {
  const hostHeader = typeof req.headers.host === 'string' ? req.headers.host : 'localhost';
  const refererOrigin =
    process.env.APP_URL?.trim() ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
    (typeof req.headers.origin === 'string' && req.headers.origin) ||
    `https://${hostHeader}`;

  const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(notifyEmail)}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Origin: refererOrigin,
      Referer: `${refererOrigin}/`,
    },
    body: JSON.stringify({
      name: params.name,
      email: params.email,
      _replyto: params.email,
      _subject: `Portfolio Connect: ${params.subject}`,
      _template: 'table',
      _captcha: 'false',
      message: params.message,
    }),
  });

  if (!res.ok) {
    return false;
  }

  const data = (await res.json()) as { success?: string | boolean };
  return data.success === 'true' || data.success === true;
}

export default async function contactHandler(
  req: ApiRequest,
  res: ApiResponse
): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    res.status(429).json({
      ok: false,
      error: 'Too many messages sent recently. Please wait a few minutes or connect on WhatsApp.',
    });
    return;
  }

  const body = await readParsedBody(req);
  if (!body) {
    res.status(400).json({ ok: false, error: 'Invalid JSON request payload.' });
    return;
  }

  // Silent honeypot discard for automated bots
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    res.status(200).json({ ok: true, status: 'delivered' });
    return;
  }

  const rawName = typeof body.name === 'string' ? sanitizeHeaderValue(body.name) : '';
  const rawEmail = typeof body.email === 'string' ? sanitizeHeaderValue(body.email) : '';
  const rawSubject = typeof body.subject === 'string' ? sanitizeHeaderValue(body.subject) : '';
  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';

  if (rawName.length < 2 || rawName.length > 100) {
    res.status(400).json({ ok: false, error: 'Please enter a valid name (2-100 characters).' });
    return;
  }
  if (!EMAIL_REGEX.test(rawEmail) || rawEmail.length > 150) {
    res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
    return;
  }
  if (rawSubject.length < 3 || rawSubject.length > 160) {
    res.status(400).json({ ok: false, error: 'Please enter a brief subject (3-160 characters).' });
    return;
  }
  if (rawMessage.length < 10 || rawMessage.length > 3000) {
    res.status(400).json({
      ok: false,
      error: 'Please enter a message between 10 and 3000 characters.',
    });
    return;
  }

  const notifyEmail = getNotifyEmail();
  const payload = {
    name: rawName,
    email: rawEmail,
    subject: rawSubject,
    message: rawMessage,
  };

  try {
    if (await sendViaResend(notifyEmail, payload)) {
      res.status(200).json({ ok: true, status: 'delivered', provider: 'resend' });
      return;
    }

    if (await sendViaSmtp(notifyEmail, payload)) {
      res.status(200).json({ ok: true, status: 'delivered', provider: 'smtp' });
      return;
    }

    if (await sendViaFormSubmitRelay(req, notifyEmail, payload)) {
      res.status(200).json({ ok: true, status: 'delivered', provider: 'formsubmit' });
      return;
    }

    res.status(200).json({
      ok: false,
      needsClientRelay: true,
      notifyEmail,
    });
  } catch (error) {
    console.error('Contact email dispatch error:', error);
    res.status(200).json({
      ok: false,
      needsClientRelay: true,
      notifyEmail,
    });
  }
}
