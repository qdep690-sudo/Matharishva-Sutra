import { env } from '../config/env.js';
import { normalizeWhatsappNumber } from '../utils/references.js';

export function isWhatsappConfigured(): boolean {
  return Boolean(
    env.whatsapp.phoneNumberId &&
      env.whatsapp.accessToken &&
      !env.whatsapp.phoneNumberId.includes('replace_with') &&
      !env.whatsapp.accessToken.includes('replace_with')
  );
}

export interface WhatsappTemplateSendInput {
  toPhone: string;
  templateName: string;
  bodyParameters: string[];
}

export interface WhatsappSendResult {
  status: 'sent' | 'dry_run' | 'failed';
  messageId?: string;
  error?: string;
  payload: Record<string, unknown>;
}

export async function sendWhatsappTemplate(input: WhatsappTemplateSendInput): Promise<WhatsappSendResult> {
  const to = normalizeWhatsappNumber(input.toPhone);
  const payload = {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'template',
    template: {
      name: input.templateName,
      language: { code: env.whatsapp.templateLang || 'en' },
      components: [
        {
          type: 'body',
          parameters: input.bodyParameters.map((text) => ({
            type: 'text',
            text: text.slice(0, 1000),
          })),
        },
      ],
    },
  };

  if (!isWhatsappConfigured()) {
    return {
      status: 'dry_run',
      error: 'WhatsApp Business Cloud API credentials not configured yet; payload logged.',
      payload,
    };
  }

  try {
    const endpoint = `https://graph.facebook.com/${env.whatsapp.apiVersion}/${env.whatsapp.phoneNumberId}/messages`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.whatsapp.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json()) as {
      messages?: Array<{ id: string }>;
      error?: { message?: string };
    };

    if (!response.ok) {
      return {
        status: 'failed',
        error: data?.error?.message || `WhatsApp API HTTP ${response.status}`,
        payload,
      };
    }

    return {
      status: 'sent',
      messageId: data?.messages?.[0]?.id,
      payload,
    };
  } catch (err) {
    return {
      status: 'failed',
      error: err instanceof Error ? err.message : 'Unknown WhatsApp network error',
      payload,
    };
  }
}
