import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { dispatchPrescriptionNotification, dispatchSessionReminder } from '../services/notifications.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole('admin', 'doctor', 'instructor'));

// 1. Overview Metrics
adminRouter.get('/stats', async (_req, res, next) => {
  try {
    const [bookingsCount, revenueSum, coursesCount, communityCount, notifCount, enquiryCount] = await Promise.all([
      query<{ total: string; confirmed: string }>(
        `SELECT COUNT(*)::text AS total,
                COUNT(*) FILTER (WHERE booking_status = 'confirmed')::text AS confirmed
         FROM bookings`
      ),
      query<{ total_inr: string }>(
        `SELECT COALESCE(SUM(amount_inr), 0)::text AS total_inr FROM bookings WHERE payment_status = 'paid'`
      ),
      query<{ total: string }>(`SELECT COUNT(*)::text AS total FROM bookings WHERE category = 'course' AND payment_status = 'paid'`),
      query<{ total: string }>('SELECT COUNT(*)::text AS total FROM community_members WHERE is_active = TRUE'),
      query<{ total: string; failed: string }>(
        `SELECT COUNT(*)::text AS total,
                COUNT(*) FILTER (WHERE status = 'failed')::text AS failed
         FROM notification_logs`
      ),
      query<{ total: string }>(`SELECT COUNT(*)::text AS total FROM contact_enquiries WHERE status = 'new'`),
    ]);

    res.json({
      stats: {
        totalBookings: Number(bookingsCount.rows[0]?.total || 0),
        confirmedBookings: Number(bookingsCount.rows[0]?.confirmed || 0),
        totalRevenueInr: Number(revenueSum.rows[0]?.total_inr || 0),
        paidCourseEnrolments: Number(coursesCount.rows[0]?.total || 0),
        communityMembers: Number(communityCount.rows[0]?.total || 0),
        notificationsSent: Number(notifCount.rows[0]?.total || 0),
        notificationsFailed: Number(notifCount.rows[0]?.failed || 0),
        newEnquiries: Number(enquiryCount.rows[0]?.total || 0),
      },
    });
  } catch (err) {
    next(err);
  }
});

// 2. Bookings & Digital Case Files
adminRouter.get('/bookings', async (req, res, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : null;
    const status = typeof req.query.status === 'string' ? req.query.status : null;
    const params: unknown[] = [];
    const filters: string[] = [];

    if (category && ['ayurveda', 'yoga', 'course'].includes(category)) {
      params.push(category);
      filters.push(`b.category = $${params.length}`);
    }
    if (status) {
      params.push(status);
      filters.push(`b.booking_status = $${params.length}`);
    }

    const where = filters.length > 0 ? `WHERE ${filters.join(' AND ')}` : '';
    const { rows } = await query(
      `SELECT b.*, p.full_name AS practitioner_name, pay.razorpay_payment_id, pay.method AS payment_method
       FROM bookings b
       LEFT JOIN practitioners p ON p.id = b.practitioner_id
       LEFT JOIN LATERAL (
         SELECT razorpay_payment_id, method FROM payments WHERE booking_id = b.id ORDER BY created_at DESC LIMIT 1
       ) pay ON TRUE
       ${where}
       ORDER BY b.created_at DESC
       LIMIT 200`,
      params
    );

    res.json({ bookings: rows });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/bookings/:id', async (req, res, next) => {
  try {
    const schema = z.object({
      booking_status: z.enum(['awaiting_payment', 'confirmed', 'completed', 'cancelled']).optional(),
      practitioner_id: z.string().uuid().nullable().optional(),
      meeting_link: z.string().max(500).nullable().optional(),
      scheduled_date: z.string().nullable().optional(),
      scheduled_time: z.string().max(80).nullable().optional(),
      prescription_text: z.string().nullable().optional(),
      prescription_notes: z.string().nullable().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid booking update payload' });
      return;
    }

    const d = parsed.data;
    const { rows } = await query(
      `UPDATE bookings SET
        booking_status = COALESCE($1, booking_status),
        practitioner_id = CASE WHEN $2::boolean THEN $3::uuid ELSE practitioner_id END,
        meeting_link = CASE WHEN $4::boolean THEN $5 ELSE meeting_link END,
        scheduled_date = CASE WHEN $6::boolean THEN $7::date ELSE scheduled_date END,
        scheduled_time = CASE WHEN $8::boolean THEN $9 ELSE scheduled_time END,
        prescription_text = COALESCE($10, prescription_text),
        prescription_notes = COALESCE($11, prescription_notes),
        updated_at = NOW()
       WHERE id = $12
       RETURNING *`,
      [
        d.booking_status || null,
        d.practitioner_id !== undefined,
        d.practitioner_id || null,
        d.meeting_link !== undefined,
        d.meeting_link || null,
        d.scheduled_date !== undefined,
        d.scheduled_date || null,
        d.scheduled_time !== undefined,
        d.scheduled_time || null,
        d.prescription_text ?? null,
        d.prescription_notes ?? null,
        req.params.id,
      ]
    );

    if (rows.length === 0) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }
    res.json({ booking: rows[0] });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/bookings/:id/send-prescription', async (req, res, next) => {
  try {
    const schema = z.object({
      prescription_text: z.string().min(3),
      prescription_notes: z.string().optional().default(''),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Prescription text is required' });
      return;
    }

    await query(
      `UPDATE bookings SET prescription_text = $1, prescription_notes = $2, updated_at = NOW() WHERE id = $3`,
      [parsed.data.prescription_text, parsed.data.prescription_notes, req.params.id]
    );

    const delivery = await dispatchPrescriptionNotification(req.params.id);
    res.json({ sent: true, delivery });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/bookings/:id/send-reminder', async (req, res, next) => {
  try {
    const delivery = await dispatchSessionReminder(req.params.id);
    res.json({ sent: true, delivery });
  } catch (err) {
    next(err);
  }
});

// 3. Services, Yoga Sessions, Courses & Pricing CRUD
const serviceSchema = z.object({
  slug: z.string().min(2).max(120),
  title: z.string().min(2).max(200),
  category: z.enum(['ayurveda', 'yoga', 'course']),
  sub_category: z.string().default('general'),
  audience_tag: z.string().nullable().optional(),
  short_description: z.string().min(5),
  full_description: z.string().min(5),
  image_url: z.string().nullable().optional(),
  fee_inr: z.number().int().min(0),
  billing_type: z.enum(['one_time', 'per_session', 'monthly', 'quarterly']).default('one_time'),
  duration_label: z.string().min(2),
  eligibility: z.string().nullable().optional(),
  schedule_summary: z.string().nullable().optional(),
  curriculum: z.array(z.string()).default([]),
  highlights: z.array(z.string()).default([]),
  requires_slot: z.boolean().default(false),
  requires_health_form: z.boolean().default(false),
  requires_consultation_first: z.boolean().default(false),
  requires_guardian_consent: z.boolean().default(false),
  requires_company_details: z.boolean().default(false),
  trainer_id: z.string().uuid().nullable().optional(),
  default_meet_link: z.string().nullable().optional(),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  display_order: z.number().int().default(0),
});

adminRouter.get('/services', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT s.*, p.full_name AS trainer_name
       FROM services s LEFT JOIN practitioners p ON p.id = s.trainer_id
       ORDER BY s.display_order ASC, s.created_at ASC`
    );
    res.json({ services: rows });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/services', requireRole('admin'), async (req, res, next) => {
  try {
    const parsed = serviceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid service payload' });
      return;
    }
    const s = parsed.data;
    const { rows } = await query(
      `INSERT INTO services (
        slug, title, category, sub_category, audience_tag, short_description, full_description,
        image_url, fee_inr, billing_type, duration_label, eligibility, schedule_summary,
        curriculum, highlights, requires_slot, requires_health_form, requires_consultation_first,
        requires_guardian_consent, requires_company_details, trainer_id, default_meet_link,
        is_featured, is_active, display_order
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15::jsonb,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25
      ) RETURNING *`,
      [
        s.slug, s.title, s.category, s.sub_category, s.audience_tag || null, s.short_description,
        s.full_description, s.image_url || null, s.fee_inr, s.billing_type, s.duration_label,
        s.eligibility || null, s.schedule_summary || null, JSON.stringify(s.curriculum),
        JSON.stringify(s.highlights), s.requires_slot, s.requires_health_form,
        s.requires_consultation_first, s.requires_guardian_consent, s.requires_company_details,
        s.trainer_id || null, s.default_meet_link || null, s.is_featured, s.is_active, s.display_order,
      ]
    );
    res.status(201).json({ service: rows[0] });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/services/:id', requireRole('admin'), async (req, res, next) => {
  try {
    const parsed = serviceSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid service update payload' });
      return;
    }
    const s = parsed.data;
    const { rows } = await query(
      `UPDATE services SET
        title = COALESCE($1, title),
        category = COALESCE($2, category),
        sub_category = COALESCE($3, sub_category),
        audience_tag = COALESCE($4, audience_tag),
        short_description = COALESCE($5, short_description),
        full_description = COALESCE($6, full_description),
        image_url = COALESCE($7, image_url),
        fee_inr = COALESCE($8, fee_inr),
        billing_type = COALESCE($9, billing_type),
        duration_label = COALESCE($10, duration_label),
        eligibility = COALESCE($11, eligibility),
        schedule_summary = COALESCE($12, schedule_summary),
        curriculum = COALESCE($13::jsonb, curriculum),
        highlights = COALESCE($14::jsonb, highlights),
        requires_slot = COALESCE($15, requires_slot),
        requires_health_form = COALESCE($16, requires_health_form),
        requires_consultation_first = COALESCE($17, requires_consultation_first),
        default_meet_link = COALESCE($18, default_meet_link),
        trainer_id = CASE WHEN $19::boolean THEN $20::uuid ELSE trainer_id END,
        is_featured = COALESCE($21, is_featured),
        is_active = COALESCE($22, is_active),
        updated_at = NOW()
       WHERE id = $23
       RETURNING *`,
      [
        s.title ?? null, s.category ?? null, s.sub_category ?? null, s.audience_tag ?? null,
        s.short_description ?? null, s.full_description ?? null, s.image_url ?? null,
        s.fee_inr ?? null, s.billing_type ?? null, s.duration_label ?? null,
        s.eligibility ?? null, s.schedule_summary ?? null,
        s.curriculum ? JSON.stringify(s.curriculum) : null,
        s.highlights ? JSON.stringify(s.highlights) : null,
        s.requires_slot ?? null, s.requires_health_form ?? null, s.requires_consultation_first ?? null,
        s.default_meet_link ?? null, s.trainer_id !== undefined, s.trainer_id || null,
        s.is_featured ?? null, s.is_active ?? null, req.params.id,
      ]
    );
    if (rows.length === 0) {
      res.status(404).json({ error: 'Service not found' });
      return;
    }
    res.json({ service: rows[0] });
  } catch (err) {
    next(err);
  }
});

// 4. Practitioners CRUD
adminRouter.get('/practitioners', async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM practitioners ORDER BY display_order ASC, created_at ASC');
    res.json({ practitioners: rows });
  } catch (err) {
    next(err);
  }
});

const practitionerSchema = z.object({
  full_name: z.string().min(2),
  role_type: z.enum(['ayurveda_doctor', 'yoga_instructor', 'both']),
  title_subtitle: z.string().min(2),
  specialization: z.string().min(2),
  bio: z.string().min(5),
  languages: z.string().default('English, Hindi'),
  image_url: z.string().nullable().optional(),
  is_active: z.boolean().default(true),
  display_order: z.number().int().default(0),
});

adminRouter.post('/practitioners', requireRole('admin'), async (req, res, next) => {
  try {
    const parsed = practitionerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid practitioner payload' });
      return;
    }
    const p = parsed.data;
    const { rows } = await query(
      `INSERT INTO practitioners (full_name, role_type, title_subtitle, specialization, bio, languages, image_url, is_active, display_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [p.full_name, p.role_type, p.title_subtitle, p.specialization, p.bio, p.languages, p.image_url || null, p.is_active, p.display_order]
    );
    res.status(201).json({ practitioner: rows[0] });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/practitioners/:id', requireRole('admin'), async (req, res, next) => {
  try {
    const parsed = practitionerSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid practitioner update' });
      return;
    }
    const p = parsed.data;
    const { rows } = await query(
      `UPDATE practitioners SET
        full_name = COALESCE($1, full_name),
        role_type = COALESCE($2, role_type),
        title_subtitle = COALESCE($3, title_subtitle),
        specialization = COALESCE($4, specialization),
        bio = COALESCE($5, bio),
        languages = COALESCE($6, languages),
        image_url = COALESCE($7, image_url),
        is_active = COALESCE($8, is_active),
        updated_at = NOW()
       WHERE id = $9 RETURNING *`,
      [p.full_name ?? null, p.role_type ?? null, p.title_subtitle ?? null, p.specialization ?? null, p.bio ?? null, p.languages ?? null, p.image_url ?? null, p.is_active ?? null, req.params.id]
    );
    if (rows.length === 0) {
      res.status(404).json({ error: 'Practitioner not found' });
      return;
    }
    res.json({ practitioner: rows[0] });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/practitioners/:id', requireRole('admin'), async (req, res, next) => {
  try {
    await query('DELETE FROM practitioners WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// 5. Availability Slots
adminRouter.get('/slots', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT s.*, s.slot_date::text, to_char(s.start_time, 'HH24:MI') AS start_time,
              to_char(s.end_time, 'HH24:MI') AS end_time, p.full_name AS practitioner_name
       FROM availability_slots s
       LEFT JOIN practitioners p ON p.id = s.practitioner_id
       WHERE s.slot_date >= CURRENT_DATE - INTERVAL '1 day'
       ORDER BY s.slot_date ASC, s.start_time ASC`
    );
    res.json({ slots: rows });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/slots', requireRole('admin'), async (req, res, next) => {
  try {
    const schema = z.object({
      category: z.enum(['ayurveda', 'yoga', 'course']),
      practitioner_id: z.string().uuid().nullable().optional(),
      slot_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      start_time: z.string(),
      end_time: z.string(),
      max_capacity: z.number().int().min(1).default(1),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid slot details' });
      return;
    }
    const d = parsed.data;
    const { rows } = await query(
      `INSERT INTO availability_slots (category, practitioner_id, slot_date, start_time, end_time, max_capacity)
       VALUES ($1, $2, $3::date, $4::time, $5::time, $6)
       ON CONFLICT (slot_date, start_time, practitioner_id, category) DO UPDATE SET
         end_time = EXCLUDED.end_time,
         max_capacity = EXCLUDED.max_capacity,
         is_active = TRUE
       RETURNING *`,
      [d.category, d.practitioner_id || null, d.slot_date, d.start_time, d.end_time, d.max_capacity]
    );
    res.status(201).json({ slot: rows[0] });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/slots/:id', requireRole('admin'), async (req, res, next) => {
  try {
    await query('DELETE FROM availability_slots WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// 6. Payments Audit
adminRouter.get('/payments', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT p.*, b.booking_reference, b.receipt_number, b.customer_name, b.customer_email, b.service_title_snapshot
       FROM payments p
       JOIN bookings b ON b.id = p.booking_id
       ORDER BY p.created_at DESC
       LIMIT 200`
    );
    res.json({ payments: rows });
  } catch (err) {
    next(err);
  }
});

// 7. Blogs CRUD
const blogSchema = z.object({
  slug: z.string().min(2),
  title: z.string().min(3),
  category: z.enum(['ayurveda', 'yoga']),
  target_audience: z.string().default('General Wellness & Clinicians'),
  excerpt: z.string().min(5),
  content: z.string().min(10),
  cover_image: z.string().nullable().optional(),
  author_name: z.string().min(2),
  read_time_minutes: z.number().int().min(1).default(5),
  is_published: z.boolean().default(true),
});

adminRouter.get('/blogs', async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM blogs ORDER BY published_at DESC');
    res.json({ blogs: rows });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/blogs', requireRole('admin'), async (req, res, next) => {
  try {
    const parsed = blogSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid blog payload' });
      return;
    }
    const b = parsed.data;
    const { rows } = await query(
      `INSERT INTO blogs (slug, title, category, target_audience, excerpt, content, cover_image, author_name, read_time_minutes, is_published)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [b.slug, b.title, b.category, b.target_audience, b.excerpt, b.content, b.cover_image || null, b.author_name, b.read_time_minutes, b.is_published]
    );
    res.status(201).json({ blog: rows[0] });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/blogs/:id', requireRole('admin'), async (req, res, next) => {
  try {
    const parsed = blogSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid blog update' });
      return;
    }
    const b = parsed.data;
    const { rows } = await query(
      `UPDATE blogs SET
        title = COALESCE($1, title),
        category = COALESCE($2, category),
        target_audience = COALESCE($3, target_audience),
        excerpt = COALESCE($4, excerpt),
        content = COALESCE($5, content),
        author_name = COALESCE($6, author_name),
        is_published = COALESCE($7, is_published),
        updated_at = NOW()
       WHERE id = $8 RETURNING *`,
      [b.title ?? null, b.category ?? null, b.target_audience ?? null, b.excerpt ?? null, b.content ?? null, b.author_name ?? null, b.is_published ?? null, req.params.id]
    );
    res.json({ blog: rows[0] });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/blogs/:id', requireRole('admin'), async (req, res, next) => {
  try {
    await query('DELETE FROM blogs WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// 8. Events CRUD
const eventSchema = z.object({
  slug: z.string().min(2),
  title: z.string().min(2),
  event_type: z.string().default('Workshop'),
  event_date: z.string().nullable().optional(),
  time_label: z.string().default('To be announced'),
  mode: z.string().default('Online · Google Meet'),
  fee_inr: z.number().int().min(0).default(0),
  description: z.string().min(5),
  linked_service_id: z.string().uuid().nullable().optional(),
  is_published: z.boolean().default(true),
});

adminRouter.get('/events', async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM events ORDER BY event_date ASC NULLS LAST');
    res.json({ events: rows });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/events', requireRole('admin'), async (req, res, next) => {
  try {
    const parsed = eventSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid event payload' });
      return;
    }
    const e = parsed.data;
    const { rows } = await query(
      `INSERT INTO events (slug, title, event_type, event_date, time_label, mode, fee_inr, description, linked_service_id, is_published)
       VALUES ($1,$2,$3,$4::date,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [e.slug, e.title, e.event_type, e.event_date || null, e.time_label, e.mode, e.fee_inr, e.description, e.linked_service_id || null, e.is_published]
    );
    res.status(201).json({ event: rows[0] });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/events/:id', requireRole('admin'), async (req, res, next) => {
  try {
    await query('DELETE FROM events WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// 9. Community, Enquiries, Notification Logs & Site Settings
adminRouter.get('/community', async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM community_members ORDER BY created_at DESC LIMIT 250');
    res.json({ members: rows });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/enquiries', async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM contact_enquiries ORDER BY created_at DESC LIMIT 200');
    res.json({ enquiries: rows });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/enquiries/:id', async (req, res, next) => {
  try {
    const status = req.body?.status;
    if (!['new', 'in_review', 'resolved'].includes(status)) {
      res.status(400).json({ error: 'Invalid status' });
      return;
    }
    const { rows } = await query('UPDATE contact_enquiries SET status = $1 WHERE id = $2 RETURNING *', [status, req.params.id]);
    res.json({ enquiry: rows[0] });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/notifications', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT nl.*, b.booking_reference, b.customer_name
       FROM notification_logs nl
       LEFT JOIN bookings b ON b.id = nl.booking_id
       ORDER BY nl.created_at DESC
       LIMIT 300`
    );
    res.json({ logs: rows });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/settings', async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM site_settings WHERE id = 1');
    res.json({ settings: rows[0] });
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/settings', requireRole('admin'), async (req, res, next) => {
  try {
    const schema = z.object({
      brand_name: z.string().min(2),
      brand_short_code: z.string().min(1).max(20),
      tagline: z.string().min(2),
      support_email: z.string().email(),
      support_phone: z.string().min(4),
      clinic_address: z.string().min(2),
      consultation_hours: z.string().min(2),
      medical_disclaimer: z.string().min(10),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid settings update' });
      return;
    }
    const s = parsed.data;
    const { rows } = await query(
      `UPDATE site_settings SET
        brand_name = $1, brand_short_code = $2, tagline = $3,
        support_email = $4, support_phone = $5, clinic_address = $6,
        consultation_hours = $7, medical_disclaimer = $8, updated_at = NOW()
       WHERE id = 1 RETURNING *`,
      [s.brand_name, s.brand_short_code, s.tagline, s.support_email, s.support_phone, s.clinic_address, s.consultation_hours, s.medical_disclaimer]
    );
    res.json({ settings: rows[0] });
  } catch (err) {
    next(err);
  }
});
