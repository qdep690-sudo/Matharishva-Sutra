import { env } from '../config/env.js';

export function isBrevoConfigured(): boolean {
  return Boolean(
    env.brevo.apiKey &&
      env.brevo.senderEmail &&
      !env.brevo.apiKey.includes('replace_with')
  );
}

export interface EmailSendInput {
  toEmail: string;
  toName: string;
  subject: string;
  htmlContent: string;
}

export interface EmailSendResult {
  status: 'sent' | 'dry_run' | 'failed';
  messageId?: string;
  error?: string;
  payload: Record<string, unknown>;
}

export async function sendBrevoEmail(input: EmailSendInput): Promise<EmailSendResult> {
  const payload = {
    sender: {
      name: env.brevo.senderName,
      email: env.brevo.senderEmail,
    },
    to: [{ email: input.toEmail, name: input.toName }],
    subject: input.subject,
    htmlContent: input.htmlContent,
  };

  if (!isBrevoConfigured()) {
    return {
      status: 'dry_run',
      error: 'Brevo API key not configured yet; email payload logged.',
      payload: { to: payload.to, subject: payload.subject },
    };
  }

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': env.brevo.apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json()) as { messageId?: string; message?: string };
    if (!response.ok) {
      return {
        status: 'failed',
        error: data?.message || `Brevo API HTTP ${response.status}`,
        payload: { to: payload.to, subject: payload.subject },
      };
    }

    return {
      status: 'sent',
      messageId: data?.messageId,
      payload: { to: payload.to, subject: payload.subject },
    };
  } catch (err) {
    return {
      status: 'failed',
      error: err instanceof Error ? err.message : 'Unknown Brevo network error',
      payload: { to: payload.to, subject: payload.subject },
    };
  }
}

export function buildBrandedEmailHtml(params: {
  brandName: string;
  shortCode: string;
  heading: string;
  greeting: string;
  intro: string;
  rows: Array<{ label: string; value: string }>;
  ctaLabel?: string;
  ctaUrl?: string;
  extraHtml?: string;
  footerNote?: string;
}): string {
  const rowsHtml = params.rows
    .map(
      (r) => `
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #e6e2d8;color:#4f6257;font-size:13px;width:38%;">${r.label}</td>
        <td style="padding:10px 14px;border-bottom:1px solid #e6e2d8;color:#1b2e24;font-size:14px;font-weight:600;">${r.value}</td>
      </tr>`
    )
    .join('');

  const ctaHtml =
    params.ctaLabel && params.ctaUrl
      ? `<div style="margin:24px 0;">
          <a href="${params.ctaUrl}" style="display:inline-block;background:#1f4432;color:#f8f5ef;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:600;font-size:14px;">
            ${params.ctaLabel}
          </a>
        </div>`
      : '';

  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:24px;background:#f4efe6;font-family:'Segoe UI',Arial,sans-serif;color:#1b2e24;">
    <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #dfd8ca;border-radius:14px;overflow:hidden;">
      <div style="background:#1c3d2d;color:#f8f5ef;padding:22px 28px;">
        <table role="presentation" style="border-collapse:collapse;">
          <tr>
            <td style="padding-right:12px;vertical-align:middle;">
              <img src="${env.frontendUrl.replace(/\/$/, '')}/logo-badge.png" alt="Matharishva Sutra logo" width="44" height="44" style="display:block;width:44px;height:44px;border-radius:9999px;border:0;" />
            </td>
            <td style="vertical-align:middle;">
              <div style="font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#b8ccb8;margin-bottom:2px;">${params.shortCode} · Holistic Healthcare</div>
              <div style="font-size:22px;font-weight:600;line-height:1.15;">${params.brandName}</div>
            </td>
          </tr>
        </table>
      </div>
      <div style="padding:28px;">
        <h2 style="margin:0 0 10px;font-size:20px;color:#1c3d2d;">${params.heading}</h2>
        <p style="margin:0 0 12px;font-size:15px;">${params.greeting}</p>
        <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#41544a;">${params.intro}</p>
        <table style="width:100%;border-collapse:collapse;background:#faf7f1;border:1px solid #e6e2d8;border-radius:8px;">
          ${rowsHtml}
        </table>
        ${params.extraHtml || ''}
        ${ctaHtml}
        <p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:#6c7d74;border-top:1px solid #ece7dc;padding-top:16px;">
          ${params.footerNote || 'Sent via WhatsApp and Email only as per your communication preference.'}
        </p>
      </div>
    </div>
  </body>
</html>`;
}
