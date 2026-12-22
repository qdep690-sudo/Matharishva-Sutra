import crypto from 'crypto';
import Razorpay from 'razorpay';
import { env } from '../config/env.js';

export function isRazorpayConfigured(): boolean {
  return Boolean(
    env.razorpay.keyId &&
      env.razorpay.keySecret &&
      !env.razorpay.keyId.includes('replace_with') &&
      !env.razorpay.keySecret.includes('replace_with')
  );
}

function getClient(): Razorpay {
  if (!isRazorpayConfigured()) {
    throw new Error('Razorpay credentials are not configured on the server.');
  }
  return new Razorpay({
    key_id: env.razorpay.keyId,
    key_secret: env.razorpay.keySecret,
  });
}

export async function createRazorpayOrder(params: {
  amountInr: number;
  receipt: string;
  notes?: Record<string, string>;
}) {
  const client = getClient();
  const amountPaise = Math.round(params.amountInr * 100);
  const order = await client.orders.create({
    amount: amountPaise,
    currency: 'INR',
    receipt: params.receipt,
    notes: params.notes || {},
  });
  return order;
}

export function verifyRazorpaySignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  if (!env.razorpay.keySecret) return false;
  const expected = crypto
    .createHmac('sha256', env.razorpay.keySecret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(params.signature, 'utf8');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export async function fetchAndEnsureCapturedPayment(paymentId: string) {
  const client = getClient();
  const payment = await client.payments.fetch(paymentId);

  if (payment.status === 'authorized') {
    const captured = await client.payments.capture(paymentId, Number(payment.amount), payment.currency || 'INR');
    return captured;
  }

  return payment;
}

export function verifyRazorpayWebhookSignature(rawBody: Buffer, signatureHeader: string | undefined): boolean {
  if (!env.razorpay.webhookSecret || !signatureHeader) return false;
  const expected = crypto
    .createHmac('sha256', env.razorpay.webhookSecret)
    .update(rawBody)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(signatureHeader, 'utf8');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
