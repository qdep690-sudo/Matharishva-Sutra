import crypto from 'crypto';

function dateStamp(): string {
  return new Date().toISOString().slice(0, 10).replace(/-/g, '');
}

function randomCode(bytes = 3): string {
  return crypto.randomBytes(bytes).toString('hex').toUpperCase();
}

export function generateBookingReference(shortCode = 'AHL'): string {
  return `${shortCode}-${dateStamp()}-${randomCode(2)}`;
}

export function generateReceiptNumber(): string {
  return `RCP-${dateStamp()}-${randomCode(3)}`;
}

export function generateCaseFileNumber(shortCode = 'AHL'): string {
  return `${shortCode}-CF-${dateStamp().slice(2)}-${randomCode(2)}`;
}

/**
 * Normalizes phone/WhatsApp number to digits only (E.164 without '+').
 * Defaults 10-digit Indian mobile numbers to '91' prefix.
 */
export function normalizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}
