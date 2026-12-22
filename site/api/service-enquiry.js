import { parsePhoneNumberFromString } from 'libphonenumber-js';

const ALLOWED_SERVICES = new Map([
  ['website-development', { title: 'Website Development', allowWebsiteUrl: false }],
  ['website-redesign', { title: 'Website Redesign', allowWebsiteUrl: true }],
  ['website-maintenance', { title: 'Website Maintenance', allowWebsiteUrl: true }],
  ['ecommerce-development', { title: 'E-Commerce Development', allowWebsiteUrl: false }],
]);

// In-memory idempotency and rate-limit stores (per serverless instance)
const idempotencyStore = new Map();
const rateLimitStore = new Map();

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeWebsiteUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return { valid: true, normalized: '' };
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return { valid: false, normalized: '' };
  }
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || !parsed.hostname.includes('.')) {
      return { valid: false, normalized: '' };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return { valid: false, normalized: '' };
  }
}

async function sendEmailWithRetry({ to, from, apiKey, subject, html, text }, maxAttempts = 3) {
  let lastError = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ from, to: [to], subject, html, text }),
      });
      if (res.ok) return await res.json();
      lastError = new Error(`Email provider responded with ${res.status}`);
    } catch (err) {
      lastError = err;
    }
    if (attempt < maxAttempts) {
      await new Promise((r) => setTimeout(r, 350 * attempt));
    }
  }
  throw lastError || new Error('Email delivery failed');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'METHOD_NOT_ALLOWED' });
  }

  // Basic per-IP rate limiting (10 requests per 10 minutes)
  const ip =
    String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';
  const now = Date.now();
  const recent = (rateLimitStore.get(ip) || []).filter((ts) => now - ts < 10 * 60 * 1000);
  if (recent.length >= 10) {
    return res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
  }
  recent.push(now);
  rateLimitStore.set(ip, recent);

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const idempotencyKey = String(req.headers['idempotency-key'] || body.enquiryId || '').trim();

  if (idempotencyKey && idempotencyStore.has(idempotencyKey)) {
    return res.status(200).json(idempotencyStore.get(idempotencyKey));
  }

  // 1. Validate selected service against approved list
  const serviceId = String(body.serviceId || '').trim();
  const serviceMeta = ALLOWED_SERVICES.get(serviceId);
  if (!serviceMeta) {
    return res.status(400).json({ ok: false, error: 'INVALID_SERVICE' });
  }

  // 2. Validate full name
  const fullName = String(body.fullName || '').trim();
  if (!fullName || fullName.length > 120) {
    return res.status(400).json({ ok: false, error: 'INVALID_NAME' });
  }

  // 3. Validate email
  const email = String(body.email || '').trim();
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return res.status(400).json({ ok: false, error: 'INVALID_EMAIL' });
  }

  // 4. Validate international phone number
  const countryCode = String(body.countryCode || 'IN').trim().toUpperCase();
  const rawPhone = String(body.phoneE164 || '').trim();
  const parsedPhone = parsePhoneNumberFromString(rawPhone, countryCode);
  if (!parsedPhone || !parsedPhone.isValid()) {
    return res.status(400).json({ ok: false, error: 'INVALID_PHONE' });
  }
  const phoneE164 = parsedPhone.number;

  // 5. Validate optional website URL (only when applicable)
  let websiteUrl = '';
  if (serviceMeta.allowWebsiteUrl && body.websiteUrl) {
    const urlCheck = normalizeWebsiteUrl(body.websiteUrl);
    if (!urlCheck.valid) {
      return res.status(400).json({ ok: false, error: 'INVALID_URL' });
    }
    websiteUrl = urlCheck.normalized;
  }

  const enquiryId = idempotencyKey || `enq_${now}_${Math.random().toString(36).slice(2, 8)}`;
  const submittedAt = new Date().toISOString();
  const enquiryRecord = {
    enquiryId,
    fullName,
    email,
    countryCode: parsedPhone.country || countryCode,
    phoneE164,
    serviceId,
    serviceTitle: serviceMeta.title,
    ...(websiteUrl ? { websiteUrl } : {}),
    source: 'Website Services Section',
    submittedAt,
    status: 'new',
  };

  // Optional webhook for external database / admin dashboard integration
  const webhookUrl = process.env.ENQUIRY_WEBHOOK_URL;
  if (webhookUrl) {
    const webhookRes = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(enquiryRecord),
    }).catch(() => null);
    if (!webhookRes || !webhookRes.ok) {
      return res.status(502).json({ ok: false, error: 'STORAGE_FAILED' });
    }
  }

  // Business email notification
  const recipientEmail = process.env.SERVICE_ENQUIRY_RECIPIENT_EMAIL;
  const resendApiKey = process.env.RESEND_API_KEY;
  const emailFrom = process.env.EMAIL_FROM || 'Graphionic Infotech <onboarding@resend.dev>';

  if (!recipientEmail || !resendApiKey) {
    return res.status(503).json({ ok: false, error: 'EMAIL_NOT_CONFIGURED' });
  }

  const subject = `New Callback Request – ${serviceMeta.title} | Graphionic Infotech`;
  const textLines = [
    'New Website Service Enquiry',
    '',
    `Service: ${serviceMeta.title}`,
    `Full Name: ${fullName}`,
    `Email Address: ${email}`,
    `Phone Number: ${phoneE164}`,
    ...(websiteUrl ? [`Existing Website URL: ${websiteUrl}`] : []),
    'Enquiry Source: Website Services Section',
    `Submitted On: ${submittedAt}`,
    `Enquiry ID: ${enquiryId}`,
  ];

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;color:#0B1220;max-width:600px;margin:0 auto;padding:24px;border:1px solid #E5E7EB;border-radius:14px;">
      <h2 style="margin:0 0 16px;font-size:20px;color:#007AFF;">New Website Service Enquiry</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.6;">
        <tr><td style="padding:6px 0;color:#6B7280;width:170px;">Service</td><td style="padding:6px 0;font-weight:700;">${escapeHtml(serviceMeta.title)}</td></tr>
        <tr><td style="padding:6px 0;color:#6B7280;">Full Name</td><td style="padding:6px 0;font-weight:600;">${escapeHtml(fullName)}</td></tr>
        <tr><td style="padding:6px 0;color:#6B7280;">Email Address</td><td style="padding:6px 0;">${escapeHtml(email)}</td></tr>
        <tr><td style="padding:6px 0;color:#6B7280;">Phone Number</td><td style="padding:6px 0;font-weight:600;">${escapeHtml(phoneE164)}</td></tr>
        ${websiteUrl ? `<tr><td style="padding:6px 0;color:#6B7280;">Existing Website URL</td><td style="padding:6px 0;">${escapeHtml(websiteUrl)}</td></tr>` : ''}
        <tr><td style="padding:6px 0;color:#6B7280;">Enquiry Source</td><td style="padding:6px 0;">Website Services Section</td></tr>
        <tr><td style="padding:6px 0;color:#6B7280;">Submitted On</td><td style="padding:6px 0;">${escapeHtml(submittedAt)}</td></tr>
        <tr><td style="padding:6px 0;color:#6B7280;">Enquiry ID</td><td style="padding:6px 0;font-family:monospace;">${escapeHtml(enquiryId)}</td></tr>
      </table>
    </div>
  `;

  try {
    await sendEmailWithRetry({
      to: recipientEmail,
      from: emailFrom,
      apiKey: resendApiKey,
      subject,
      html,
      text: textLines.join('\n'),
    });
  } catch {
    return res.status(502).json({ ok: false, error: 'EMAIL_DELIVERY_FAILED' });
  }

  const successPayload = {
    ok: true,
    enquiryId,
    serviceId,
    submittedAt,
  };
  if (idempotencyKey) {
    idempotencyStore.set(idempotencyKey, successPayload);
  }
  return res.status(201).json(successPayload);
}
