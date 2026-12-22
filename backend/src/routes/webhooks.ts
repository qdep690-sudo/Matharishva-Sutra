import { Router } from 'express';
import { withTransaction } from '../db/pool.js';
import { dispatchBookingConfirmation } from '../services/notifications.js';
import { verifyRazorpayWebhookSignature } from '../services/razorpay.js';

export const webhooksRouter = Router();

/**
 * Mounted with express.raw({ type: 'application/json' }) in index.ts
 * Verifies Razorpay X-Razorpay-Signature and processes payment events idempotently.
 */
webhooksRouter.post('/razorpay', async (req, res, next) => {
  try {
    const signature = req.headers['x-razorpay-signature'] as string | undefined;
    const rawBody = Buffer.isBuffer(req.body)
      ? req.body
      : typeof req.body === 'string'
        ? Buffer.from(req.body, 'utf8')
        : null;

    if (!rawBody) {
      res.status(400).json({ error: 'Expected raw JSON buffer for webhook verification' });
      return;
    }

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      res.status(401).json({ error: 'Invalid Razorpay webhook signature' });
      return;
    }

    const event = JSON.parse(rawBody.toString('utf8')) as {
      event: string;
      payload?: {
        payment?: {
          entity?: {
            id: string;
            order_id: string;
            status: string;
            method?: string;
            error_code?: string;
            error_description?: string;
          };
        };
      };
    };

    const webhookEventId = (req.headers['x-razorpay-event-id'] as string | undefined) || null;
    const paymentEntity = event.payload?.payment?.entity;

    if (!paymentEntity?.order_id) {
      res.json({ received: true, ignored: true });
      return;
    }

    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      const bookingId = await withTransaction(async (client) => {
        const { rows: payRows } = await client.query<{
          id: string;
          booking_id: string;
          status: string;
        }>(
          'SELECT id, booking_id, status FROM payments WHERE razorpay_order_id = $1 FOR UPDATE',
          [paymentEntity.order_id]
        );
        if (payRows.length === 0) return null;

        const paymentRow = payRows[0];
        await client.query(
          `UPDATE payments
           SET razorpay_payment_id = COALESCE(razorpay_payment_id, $1),
               status = 'captured',
               method = COALESCE(method, $2),
               webhook_event_id = COALESCE(webhook_event_id, $3),
               raw_payload = $4::jsonb,
               verified_at = COALESCE(verified_at, NOW()),
               updated_at = NOW()
           WHERE id = $5`,
          [paymentEntity.id, paymentEntity.method || null, webhookEventId, JSON.stringify(event), paymentRow.id]
        );

        const { rows: bRows } = await client.query<{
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
           FROM bookings WHERE id = $1 FOR UPDATE`,
          [paymentRow.booking_id]
        );

        if (bRows.length === 0) return null;
        const b = bRows[0];

        if (b.payment_status !== 'paid') {
          await client.query(
            `UPDATE bookings
             SET payment_status = 'paid', booking_status = 'confirmed', updated_at = NOW()
             WHERE id = $1`,
            [b.id]
          );

          if (b.slot_id) {
            await client.query(
              `UPDATE availability_slots
               SET booked_count = LEAST(max_capacity, booked_count + 1)
               WHERE id = $1`,
              [b.slot_id]
            );
          }

          if (b.category === 'yoga' && b.communication_consent) {
            await client.query(
              `INSERT INTO community_members (full_name, email, whatsapp_number, communication_consent, source)
               VALUES ($1, $2, $3, TRUE, 'yoga_subscriber')
               ON CONFLICT (email) DO NOTHING`,
              [b.customer_name, b.customer_email, b.customer_whatsapp]
            );
          }
        }

        return b.id;
      });

      if (bookingId) {
        await dispatchBookingConfirmation(bookingId);
      }
    } else if (event.event === 'payment.failed') {
      await withTransaction(async (client) => {
        const { rows: payRows } = await client.query<{ id: string; booking_id: string }>(
          'SELECT id, booking_id FROM payments WHERE razorpay_order_id = $1 FOR UPDATE',
          [paymentEntity.order_id]
        );
        if (payRows.length === 0) return;

        await client.query(
          `UPDATE payments
           SET razorpay_payment_id = COALESCE(razorpay_payment_id, $1),
               status = 'failed',
               error_code = $2,
               error_description = $3,
               webhook_event_id = COALESCE(webhook_event_id, $4),
               raw_payload = $5::jsonb,
               updated_at = NOW()
           WHERE id = $6 AND status != 'captured'`,
          [
            paymentEntity.id,
            paymentEntity.error_code || null,
            paymentEntity.error_description || null,
            webhookEventId,
            JSON.stringify(event),
            payRows[0].id,
          ]
        );

        await client.query(
          `UPDATE bookings
           SET payment_status = 'failed', booking_status = 'cancelled', updated_at = NOW()
           WHERE id = $1 AND payment_status = 'pending'`,
          [payRows[0].booking_id]
        );
      });
    }

    res.json({ received: true });
  } catch (err) {
    next(err);
  }
});
