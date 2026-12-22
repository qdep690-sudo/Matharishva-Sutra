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

    if (!isRazorpayConfigured()) {
      res.status(503).json({
        error: 'Razorpay credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured on the server yet.',
        missingRazorpayConfig: true,
      });
      return;
    }

    const result = await withTransaction(async (client) => {
      const { rows: serviceRows } = await client.query<{
        id: string;
        title: string;
        category: 'ayurveda' | 'yoga' | 'course';
        fee_inr: number;
        requires_slot: boolean;
        requires_health_form: boolean;
        requires_guardian_consent: boolean;
        requires_company_details: boolean;
        trainer_id: string | null;
        default_meet_link: string | null;
      }>(
        `SELECT id, title, category, fee_inr, requires_slot, requires_health_form,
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

      // Authoritative pricing from DB
      const amountInr = service.fee_inr;

      const { rows: bookingRows } = await client.query<{ id: string }>(
        `INSERT INTO bookings (
          booking_reference, receipt_number, case_file_number, service_id, category,
          service_title_snapshot, customer_name, customer_email, customer_whatsapp,
          slot_id, scheduled_date, scheduled_time, practitioner_id, amount_inr, currency,
          payment_status, booking_status, communication_consent, is_first_time_prakriti,
          intake_data, meeting_link
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::date, $12, $13, $14, 'INR',
          'pending', 'awaiting_payment', $15, $16, $17::jsonb, $18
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
          input.communicationConsent,
          input.isFirstTimePrakriti,
          JSON.stringify(input.intakeData || {}),
          service.default_meet_link,
        ]
      );

      const bookingId = bookingRows[0].id;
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

    res.status(201).json(result);
  } catch (err) {
    const statusCode = (err as { statusCode?: number }).statusCode;
    if (statusCode) {
      res.status(statusCode).json({ error: (err as Error).message });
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
