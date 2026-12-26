import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { query, withTransaction } from '../db/pool.js';
import { paymentRateLimiter } from '../middleware/security.js';
import { dispatchBookingConfirmation } from '../services/notifications.js';
import {
  createRazorpayOrder,
  fetchAndEnsureCapturedPayment,
  isRazorpayConfigured,
  verifyRazorpaySignature,
} from '../services/razorpay.js';
import {
  generateBookingReference,
  generateCaseFileNumber,
  generateReceiptNumber,
} from '../utils/references.js';

export const bookingsRouter = Router();

const INITIAL_CONSULTATION_SLUG = 'initial-ayurveda-consultation';
const FOLLOWUP_CONSULTATION_SLUG = 'follow-up-ayurveda-consultation';

function normalizePhoneDigits(phone?: string | null): string {
  return (phone || '').replace(/\D/g, '');
}

async function evaluateFollowUpEligibility(
  db: { query: typeof query },
  email?: string | null,
  whatsappNumber?: string | null
): Promise<{
  eligible: boolean;
  reason: 'within_one_month' | 'expired' | 'not_found';
  firstConsultationRef?: string;
  firstConsultationDate?: string;
  freeUntilDate?: string;
}> {
  const normalizedEmail = (email || '').trim().toLowerCase();
  const digits = normalizePhoneDigits(whatsappNumber);
  const last10 = digits.length >= 10 ? digits.slice(-10) : '';

  if (!normalizedEmail && digits.length < 8) {
    return { eligible: false, reason: 'not_found' };
  }

  const { rows } = await db.query<{
    booking_reference: string;
    consult_date: string;
    within_one_month: boolean;
    free_until: string;
  }>(
    `SELECT b.booking_reference,
            COALESCE(b.scheduled_date, b.created_at::date)::text AS consult_date,
            (
              COALESCE(b.scheduled_date, b.created_at::date) >= (CURRENT_DATE - INTERVAL '1 month')::date
              AND COALESCE(b.scheduled_date, b.created_at::date) <= CURRENT_DATE
            ) AS within_one_month,
            (COALESCE(b.scheduled_date, b.created_at::date) + INTERVAL '1 month')::date::text AS free_until
     FROM bookings b
     JOIN services s ON s.id = b.service_id
     WHERE s.slug = $1
       AND b.booking_status = 'completed'
       AND b.payment_status = 'paid'
       AND (
         ($2 <> '' AND LOWER(b.customer_email) = $2)
         OR ($3 <> '' AND regexp_replace(b.customer_whatsapp, '\\D', '', 'g') = $3)
         OR ($4 <> '' AND LENGTH(regexp_replace(b.customer_whatsapp, '\\D', '', 'g')) >= 10 AND RIGHT(regexp_replace(b.customer_whatsapp, '\\D', '', 'g'), 10) = $4)
       )
     ORDER BY COALESCE(b.scheduled_date, b.created_at::date) DESC, b.created_at DESC
     LIMIT 1`,
    [INITIAL_CONSULTATION_SLUG, normalizedEmail, digits, last10]
  );

  if (rows.length === 0) {
    return { eligible: false, reason: 'not_found' };
  }

  const first = rows[0];
  if (first.within_one_month) {
    return {
      eligible: true,
      reason: 'within_one_month',
      firstConsultationRef: first.booking_reference,
      firstConsultationDate: first.consult_date,
      freeUntilDate: first.free_until,
    };
  }

  return {
    eligible: false,
    reason: 'expired',
    firstConsultationRef: first.booking_reference,
    firstConsultationDate: first.consult_date,
    freeUntilDate: first.free_until,
  };
}

const eligibilitySchema = z.object({
  email: z.string().email().optional().or(z.literal('')),
  whatsappNumber: z.string().max(25).optional().or(z.literal('')),
});

bookingsRouter.post('/check-followup-eligibility', paymentRateLimiter, async (req, res, next) => {
  try {
    const parsed = eligibilitySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a valid email address or phone number.' });
      return;
    }

    const { rows: svcRows } = await query<{ fee_inr: number }>(
      'SELECT fee_inr FROM services WHERE slug = $1 AND is_active = TRUE LIMIT 1',
      [FOLLOWUP_CONSULTATION_SLUG]
    );
    const standardFee = svcRows[0]?.fee_inr ?? 800;

    const result = await evaluateFollowUpEligibility(
      { query },
      parsed.data.email,
      parsed.data.whatsappNumber
    );

    res.json({
      ...result,
      amountInr: result.eligible ? 0 : standardFee,
      standardFeeInr: standardFee,
    });
  } catch (err) {
    next(err);
  }
});

const createOrderSchema = z.object({
  fullName: z.string().min(2).max(150),
  email: z.string().email(),
  whatsappNumber: z.string().min(8).max(25),
  category: z.enum(['ayurveda', 'yoga', 'course']),
  serviceId: z.string().uuid(),
  slotId: z.string().uuid().optional().nullable(),
  scheduledDate: z.string().optional().nullable(),
  scheduledTime: z.string().optional().nullable(),
  communicationConsent: z.boolean(),
  isFirstTimePrakriti: z.boolean().optional().default(false),
  expectFreeFollowUp: z.boolean().optional().default(false),
  intakeData: z.record(z.unknown()).optional().default({}),
});

bookingsRouter.post('/create-order', paymentRateLimiter, async (req, res, next) => {
  try {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid booking details' });
      return;
    }

    const input = parsed.data;
    if (!input.communicationConsent) {
      res.status(400).json({
        error: 'Please provide communication consent so we can send your booking receipt, joining link, and reminders via WhatsApp and Email.',
      });
      return;
    }

    const result = await withTransaction(async (client) => {
      const { rows: serviceRows } = await client.query<{
        id: string;
        slug: string;
        title: string;
        category: 'ayurveda' | 'yoga' | 'course';
        sub_category: string;
        fee_inr: number;
        requires_slot: boolean;
        requires_health_form: boolean;
        requires_guardian_consent: boolean;
        requires_company_details: boolean;
        trainer_id: string | null;
        default_meet_link: string | null;
      }>(
        `SELECT id, slug, title, category, sub_category, fee_inr, requires_slot, requires_health_form,
                requires_guardian_consent, requires_company_details, trainer_id, default_meet_link
         FROM services WHERE id = $1 AND is_active = TRUE`,
        [input.serviceId]
      );

      if (serviceRows.length === 0) {
        throw Object.assign(new Error('Selected service was not found or is inactive.'), { statusCode: 404 });
      }

      const service = serviceRows[0];
      if (service.category !== input.category) {
        throw Object.assign(new Error('Selected service does not match the chosen category.'), { statusCode: 400 });
      }
      if (service.category === 'course' && service.sub_category === 'non_medical') {
        throw Object.assign(
          new Error('Online payment is not enabled for this course yet. Please submit an enquiry via the Contact page.'),
          { statusCode: 400 }
        );
      }
      if (service.fee_inr <= 0) {
        throw Object.assign(
          new Error('This course is fee on enquiry and cannot be booked online. Please submit an enquiry via the Contact page.'),
          { statusCode: 400 }
        );
      }

      if (service.requires_guardian_consent && !input.intakeData?.guardianConsent) {
        throw Object.assign(new Error('Parent or guardian consent is required for Yoga for Teens.'), { statusCode: 400 });
      }

      if (service.requires_company_details && !input.intakeData?.companyName) {
        throw Object.assign(new Error('Organization name is required for Corporate Yoga.'), { statusCode: 400 });
      }

      let resolvedDate: string | null = input.scheduledDate || null;
      let resolvedTime: string | null = input.scheduledTime || null;
      let resolvedPractitionerId = service.trainer_id;

      if (input.slotId) {
        const { rows: slotRows } = await client.query<{
          id: string;
          slot_date: string;
          start_time: string;
          end_time: string;
          max_capacity: number;
          booked_count: number;
          practitioner_id: string | null;
        }>(
          `SELECT id, slot_date::text, to_char(start_time, 'HH24:MI') AS start_time,
                  to_char(end_time, 'HH24:MI') AS end_time, max_capacity, booked_count, practitioner_id
           FROM availability_slots WHERE id = $1 AND is_active = TRUE FOR UPDATE`,
          [input.slotId]
        );
        if (slotRows.length === 0) {
          throw Object.assign(new Error('Selected appointment slot is no longer available.'), { statusCode: 400 });
        }
        const slot = slotRows[0];
        if (slot.booked_count >= slot.max_capacity) {
          throw Object.assign(new Error('Selected time slot is already full. Please choose another slot.'), { statusCode: 409 });
        }
        resolvedDate = slot.slot_date;
        resolvedTime = `${slot.start_time} - ${slot.end_time} IST`;
        if (slot.practitioner_id) resolvedPractitionerId = slot.practitioner_id;
      } else if (service.requires_slot && !resolvedDate) {
        throw Object.assign(new Error('Please select an available date and time slot for this service.'), { statusCode: 400 });
      }

      const { rows: settingsRows } = await client.query<{ brand_short_code: string }>(
        'SELECT brand_short_code FROM site_settings WHERE id = 1'
      );
      const shortCode = settingsRows[0]?.brand_short_code || env.brand.shortCode;
      const bookingReference = generateBookingReference(shortCode);
      const receiptNumber = generateReceiptNumber();
      const needsCaseFile = service.category === 'ayurveda' || service.requires_health_form;
      const caseFileNumber = needsCaseFile ? generateCaseFileNumber(shortCode) : null;

      // Authoritative pricing from DB + server-verified follow-up eligibility
      let amountInr = service.fee_inr;
      let isFreeFollowUp = false;
      let freeFollowUpSourceRef: string | undefined;

      if (service.slug === FOLLOWUP_CONSULTATION_SLUG) {
        const eligibility = await evaluateFollowUpEligibility(
          client as unknown as { query: typeof query },
          input.email,
          input.whatsappNumber
        );
        if (eligibility.eligible) {
          amountInr = 0;
          isFreeFollowUp = true;
          freeFollowUpSourceRef = eligibility.firstConsultationRef;
        } else if (input.expectFreeFollowUp) {
          throw Object.assign(
            new Error(
              eligibility.reason === 'expired'
                ? `Your completed first consultation was more than 1 month ago. Follow-up consultations after 1 month are ₹${service.fee_inr.toLocaleString('en-IN')}.`
                : `No completed first consultation was found for this email or phone number. Follow-up consultations are free only within 1 month of a completed first consultation (otherwise ₹${service.fee_inr.toLocaleString('en-IN')}).`
            ),
            { statusCode: 400 }
          );
        }
      }

      if (!isFreeFollowUp && !isRazorpayConfigured()) {
        throw Object.assign(
          new Error('Razorpay credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured on the server yet.'),
          { statusCode: 503, missingRazorpayConfig: true }
        );
      }

      const finalIntakeData = isFreeFollowUp
        ? {
            ...(input.intakeData || {}),
            freeFollowUp: true,
            freeFollowUpSourceRef,
          }
        : input.intakeData || {};

      const { rows: bookingRows } = await client.query<{ id: string }>(
        `INSERT INTO bookings (
          booking_reference, receipt_number, case_file_number, service_id, category,
          service_title_snapshot, customer_name, customer_email, customer_whatsapp,
          slot_id, scheduled_date, scheduled_time, practitioner_id, amount_inr, currency,
          payment_status, booking_status, communication_consent, is_first_time_prakriti,
          intake_data, meeting_link
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::date, $12, $13, $14, 'INR',
          $15, $16, $17, $18, $19::jsonb, $20
        ) RETURNING id`,
        [
          bookingReference,
          receiptNumber,
          caseFileNumber,
          service.id,
          service.category,
          service.title,
          input.fullName.trim(),
          input.email.toLowerCase().trim(),
          input.whatsappNumber.trim(),
          input.slotId || null,
          resolvedDate,
          resolvedTime,
          resolvedPractitionerId,
          amountInr,
          isFreeFollowUp ? 'paid' : 'pending',
          isFreeFollowUp ? 'confirmed' : 'awaiting_payment',
          input.communicationConsent,
          input.isFirstTimePrakriti,
          JSON.stringify(finalIntakeData),
          service.default_meet_link,
        ]
      );

      const bookingId = bookingRows[0].id;

      // Free follow-up within 1 month: skip Razorpay and confirm immediately
      if (isFreeFollowUp) {
        if (input.slotId) {
          await client.query(
            `UPDATE availability_slots
             SET booked_count = LEAST(max_capacity, booked_count + 1)
             WHERE id = $1`,
            [input.slotId]
          );
        }

        return {
          freeBooking: true as const,
          bookingId,
          bookingReference,
          receiptNumber,
          caseFileNumber,
          amountInr: 0,
          currency: 'INR',
          serviceTitle: service.title,
        };
      }

      const order = await createRazorpayOrder({
        amountInr,
        receipt: bookingReference,
        notes: {
          booking_id: bookingId,
          booking_reference: bookingReference,
          category: service.category,
          service_title: service.title,
        },
      });

      await client.query(
        `INSERT INTO payments (booking_id, razorpay_order_id, amount_paise, currency, status)
         VALUES ($1, $2, $3, 'INR', 'created')`,
        [bookingId, order.id, order.amount]
      );

      return {
        freeBooking: false as const,
        bookingId,
        bookingReference,
        receiptNumber,
        caseFileNumber,
        razorpayOrderId: order.id,
        amountPaise: order.amount,
        amountInr,
        currency: order.currency,
        keyId: env.razorpay.keyId,
        serviceTitle: service.title,
      };
    });

    if (result.freeBooking) {
      await dispatchBookingConfirmation(result.bookingId);
      const { rows: receiptRows } = await query(
        `SELECT b.booking_reference, b.receipt_number, b.case_file_number, b.category,
                b.service_title_snapshot, b.customer_name, b.customer_email, b.customer_whatsapp,
                b.scheduled_date::text, b.scheduled_time, b.amount_inr, b.currency,
                b.payment_status, b.booking_status, b.meeting_link, b.created_at
         FROM bookings b
         WHERE b.id = $1`,
        [result.bookingId]
      );
      res.status(201).json({ freeBooking: true, verified: true, amountInr: 0, receipt: receiptRows[0] });
      return;
    }

    res.status(201).json(result);
  } catch (err) {
    const typedErr = err as { statusCode?: number; missingRazorpayConfig?: boolean };
    if (typedErr.statusCode) {
      res.status(typedErr.statusCode).json({
        error: (err as Error).message,
        ...(typedErr.missingRazorpayConfig ? { missingRazorpayConfig: true } : {}),
      });
      return;
    }
    next(err);
  }
});

const verifySchema = z.object({
  bookingReference: z.string().min(4),
  razorpayOrderId: z.string().min(4),
  razorpayPaymentId: z.string().min(4),
  razorpaySignature: z.string().min(10),
});

bookingsRouter.post('/verify-payment', paymentRateLimiter, async (req, res, next) => {
  try {
    const parsed = verifySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid payment verification payload' });
      return;
    }

    const { bookingReference, razorpayOrderId, razorpayPaymentId, razorpaySignature } = parsed.data;

    const validSignature = verifyRazorpaySignature({
      orderId: razorpayOrderId,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature,
    });

    if (!validSignature) {
      res.status(400).json({ error: 'Payment signature verification failed.' });
      return;
    }

    // Verify captured status directly with Razorpay server-to-server
    const rzpPayment = await fetchAndEnsureCapturedPayment(razorpayPaymentId);
    if (rzpPayment.status !== 'captured' && rzpPayment.status !== 'authorized') {
      res.status(400).json({ error: `Payment is in unexpected status: ${rzpPayment.status}` });
      return;
    }

    const verifiedBooking = await withTransaction(async (client) => {
      const { rows: bookingRows } = await client.query<{
        id: string;
        slot_id: string | null;
        category: string;
        customer_name: string;
        customer_email: string;
        customer_whatsapp: string;
        communication_consent: boolean;
        payment_status: string;
      }>(
        `SELECT id, slot_id, category, customer_name, customer_email, customer_whatsapp,
                communication_consent, payment_status
         FROM bookings WHERE booking_reference = $1 FOR UPDATE`,
        [bookingReference]
      );

      if (bookingRows.length === 0) {
        throw Object.assign(new Error('Booking record not found.'), { statusCode: 404 });
      }

      const booking = bookingRows[0];
      const wasAlreadyPaid = booking.payment_status === 'paid';

      await client.query(
        `UPDATE payments
         SET razorpay_payment_id = $1,
             razorpay_signature = $2,
             status = 'captured',
             method = $3,
             raw_payload = $4::jsonb,
             verified_at = NOW(),
             updated_at = NOW()
         WHERE booking_id = $5 AND razorpay_order_id = $6`,
        [
          razorpayPaymentId,
          razorpaySignature,
          rzpPayment.method || null,
          JSON.stringify(rzpPayment),
          booking.id,
          razorpayOrderId,
        ]
      );

      if (!wasAlreadyPaid) {
        await client.query(
          `UPDATE bookings
           SET payment_status = 'paid',
               booking_status = 'confirmed',
               updated_at = NOW()
           WHERE id = $1`,
          [booking.id]
        );

        if (booking.slot_id) {
          await client.query(
            `UPDATE availability_slots
             SET booked_count = LEAST(max_capacity, booked_count + 1)
             WHERE id = $1`,
            [booking.slot_id]
          );
        }

        // Reference proposal rule: paid Yoga subscribers are added to Holistic Community
        if (booking.category === 'yoga' && booking.communication_consent) {
          await client.query(
            `INSERT INTO community_members (full_name, email, whatsapp_number, communication_consent, source)
             VALUES ($1, $2, $3, TRUE, 'yoga_subscriber')
             ON CONFLICT (email) DO UPDATE SET
               whatsapp_number = EXCLUDED.whatsapp_number,
               is_active = TRUE`,
            [booking.customer_name, booking.customer_email, booking.customer_whatsapp]
          );
        }
      }

      return booking.id;
    });

    // Idempotent WhatsApp + Email confirmation dispatch
    await dispatchBookingConfirmation(verifiedBooking);

    const { rows: receiptRows } = await query(
      `SELECT b.booking_reference, b.receipt_number, b.case_file_number, b.category,
              b.service_title_snapshot, b.customer_name, b.customer_email, b.customer_whatsapp,
              b.scheduled_date::text, b.scheduled_time, b.amount_inr, b.currency,
              b.payment_status, b.booking_status, b.meeting_link, b.created_at,
              p.razorpay_order_id, p.razorpay_payment_id, p.method, p.verified_at
       FROM bookings b
       LEFT JOIN payments p ON p.booking_id = b.id AND p.status = 'captured'
       WHERE b.id = $1`,
      [verifiedBooking]
    );

    res.json({ verified: true, receipt: receiptRows[0] });
  } catch (err) {
    const statusCode = (err as { statusCode?: number }).statusCode;
    if (statusCode) {
      res.status(statusCode).json({ error: (err as Error).message });
      return;
    }
    next(err);
  }
});

bookingsRouter.post('/mark-failed', async (req, res, next) => {
  try {
    const schema = z.object({
      bookingReference: z.string(),
      razorpayOrderId: z.string().optional(),
      status: z.enum(['failed', 'cancelled']).default('failed'),
      errorCode: z.string().optional(),
      errorDescription: z.string().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid payload' });
      return;
    }
    const { bookingReference, razorpayOrderId, status, errorCode, errorDescription } = parsed.data;

    await withTransaction(async (client) => {
      const { rows } = await client.query<{ id: string; payment_status: string }>(
        'SELECT id, payment_status FROM bookings WHERE booking_reference = $1 FOR UPDATE',
        [bookingReference]
      );
      if (rows.length === 0 || rows[0].payment_status === 'paid') return;

      await client.query(
        `UPDATE bookings
         SET payment_status = $1, booking_status = 'cancelled', updated_at = NOW()
         WHERE id = $2`,
        [status, rows[0].id]
      );

      if (razorpayOrderId) {
        await client.query(
          `UPDATE payments
           SET status = $1, error_code = $2, error_description = $3, updated_at = NOW()
           WHERE booking_id = $4 AND razorpay_order_id = $5`,
          [status, errorCode || null, errorDescription || null, rows[0].id, razorpayOrderId]
        );
      }
    });

    res.json({ recorded: true, status });
  } catch (err) {
    next(err);
  }
});

bookingsRouter.get('/:reference/receipt', async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT b.booking_reference, b.receipt_number, b.case_file_number, b.category,
              b.service_title_snapshot, b.customer_name, b.customer_email,
              b.scheduled_date::text, b.scheduled_time, b.amount_inr, b.currency,
              b.payment_status, b.booking_status, b.meeting_link, b.created_at,
              p.razorpay_order_id, p.razorpay_payment_id, p.method, p.verified_at
       FROM bookings b
       LEFT JOIN payments p ON p.booking_id = b.id
       WHERE b.booking_reference = $1
       ORDER BY p.created_at DESC
       LIMIT 1`,
      [req.params.reference]
    );

    if (rows.length === 0) {
      res.status(404).json({ error: 'Receipt not found' });
      return;
    }

    res.json({ receipt: rows[0] });
  } catch (err) {
    next(err);
  }
});
