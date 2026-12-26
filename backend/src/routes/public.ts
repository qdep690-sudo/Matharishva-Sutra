import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { query } from '../db/pool.js';
import { dispatchEnquiryAlert } from '../services/notifications.js';
import { isRazorpayConfigured } from '../services/razorpay.js';

export const publicRouter = Router();

publicRouter.get('/config', async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM site_settings WHERE id = 1');
    const settings = rows[0] || {
      brand_name: env.brand.name,
      brand_short_code: env.brand.shortCode,
      tagline: env.brand.tagline,
      support_email: env.brand.supportEmail,
      support_phone: env.brand.supportPhone,
      clinic_address: env.brand.clinicAddress,
      consultation_hours: 'Mon - Sat · 7:00 AM to 8:00 PM IST',
      medical_disclaimer:
        'Educational wellness tools such as the Prakriti self-assessment do not constitute a medical diagnosis. Please consult a qualified Ayurveda physician.',
    };

    res.json({
      settings,
      payments: {
        razorpayKeyId: isRazorpayConfigured() ? env.razorpay.keyId : null,
        configured: isRazorpayConfigured(),
        currency: 'INR',
      },
    });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/services', async (req, res, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : null;
    const params: unknown[] = [];
    let where = `WHERE s.is_active = TRUE
      AND NOT (
        s.category = 'course'
        AND (
          s.slug IN (
            'ayurveda-for-non-medical-students',
            'classical-yoga-techniques',
            'pranayama-meditation-mastery'
          )
          OR (
            s.sub_category IN ('non_medical', 'yoga_techniques', 'pranayama')
            AND s.slug NOT IN (
              'dinacharya-gut-health-metabolism',
              'dinacharya-better-skin-health',
              'eating-and-drinking-etiquettes-ayurveda',
              'cooking-the-ayurveda-way',
              'busy-life-find-calm-ayurveda-yoga',
              'ayurveda-yoga-menopausal-disturbances',
              '21-day-challenge-ayurveda-lifestyle'
            )
          )
        )
      )`;
    if (category && ['ayurveda', 'yoga', 'course'].includes(category)) {
      params.push(category);
      where += ` AND s.category = $${params.length}`;
    }

    const { rows } = await query(
      `SELECT s.*, p.full_name AS trainer_name, p.title_subtitle AS trainer_title
       FROM services s
       LEFT JOIN practitioners p ON p.id = s.trainer_id
       ${where}
       ORDER BY s.display_order ASC, s.created_at ASC`,
      params
    );
    res.json({ services: rows });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/practitioners', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, full_name, role_type, title_subtitle, specialization, bio, languages, image_url
       FROM practitioners
       WHERE is_active = TRUE
       ORDER BY display_order ASC, created_at ASC`
    );
    res.json({ practitioners: rows });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/slots', async (req, res, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : 'ayurveda';
    const date = typeof req.query.date === 'string' ? req.query.date : null;

    const params: unknown[] = [category];
    let dateFilter = 'AND s.slot_date >= CURRENT_DATE';
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      params.push(date);
      dateFilter = `AND s.slot_date = $${params.length}::date`;
    }

    const { rows } = await query(
      `SELECT s.id, s.category, s.slot_date::text, to_char(s.start_time, 'HH24:MI') AS start_time,
              to_char(s.end_time, 'HH24:MI') AS end_time, s.max_capacity, s.booked_count,
              p.id AS practitioner_id, p.full_name AS practitioner_name
       FROM availability_slots s
       LEFT JOIN practitioners p ON p.id = s.practitioner_id
       WHERE s.category = $1
         AND s.is_active = TRUE
         AND s.booked_count < s.max_capacity
         ${dateFilter}
       ORDER BY s.slot_date ASC, s.start_time ASC
       LIMIT 60`,
      params
    );

    res.json({ slots: rows });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/blogs', async (req, res, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : null;
    const params: unknown[] = [];
    let where = 'WHERE is_published = TRUE';
    if (category && ['ayurveda', 'yoga'].includes(category)) {
      params.push(category);
      where += ` AND category = $${params.length}`;
    }

    const { rows } = await query(
      `SELECT id, slug, title, category, target_audience, excerpt, content, cover_image,
              author_name, read_time_minutes, published_at
       FROM blogs ${where} ORDER BY published_at DESC`,
      params
    );
    res.json({ blogs: rows });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/blogs/:slug', async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, slug, title, category, target_audience, excerpt, content, cover_image,
              author_name, read_time_minutes, published_at
       FROM blogs WHERE slug = $1 AND is_published = TRUE`,
      [req.params.slug]
    );
    if (rows.length === 0) {
      res.status(404).json({ error: 'Article not found' });
      return;
    }
    res.json({ blog: rows[0] });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/events', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT e.*, s.slug AS linked_service_slug, s.category AS linked_service_category
       FROM events e
       LEFT JOIN services s ON s.id = e.linked_service_id
       WHERE e.is_published = TRUE
       ORDER BY e.event_date ASC NULLS LAST, e.created_at DESC`
    );
    res.json({ events: rows });
  } catch (err) {
    next(err);
  }
});

const prakritiSchema = z.object({
  customerName: z.string().max(150).optional(),
  customerEmail: z.string().email().optional().or(z.literal('')),
  vataScore: z.number().int().min(0).max(50),
  pittaScore: z.number().int().min(0).max(50),
  kaphaScore: z.number().int().min(0).max(50),
  dominantDosha: z.string().min(2).max(50),
  answers: z.record(z.string()),
});

publicRouter.post('/prakriti', async (req, res, next) => {
  try {
    const parsed = prakritiSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid assessment submission', details: parsed.error.flatten() });
      return;
    }

    const d = parsed.data;
    const { rows } = await query(
      `INSERT INTO prakriti_assessments (customer_name, customer_email, vata_score, pitta_score, kapha_score, dominant_dosha, answers)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)
       RETURNING id, dominant_dosha, vata_score, pitta_score, kapha_score, created_at`,
      [
        d.customerName || null,
        d.customerEmail || null,
        d.vataScore,
        d.pittaScore,
        d.kaphaScore,
        d.dominantDosha,
        JSON.stringify(d.answers),
      ]
    );

    res.status(201).json({
      assessment: rows[0],
      disclaimer:
        'This Prakriti assessment is strictly for educational self-awareness and is not a medical diagnosis. Please book an Ayurveda consultation with a qualified physician for clinical advice.',
    });
  } catch (err) {
    next(err);
  }
});

const communitySchema = z.object({
  fullName: z.string().min(2).max(150),
  email: z.string().email(),
  whatsappNumber: z.string().min(8).max(25),
  interests: z.array(z.string()).default(['ayurveda_tips', 'yoga_tips', 'daily_health']),
  communicationConsent: z.literal(true, {
    errorMap: () => ({ message: 'Consent is required to receive WhatsApp and Email tips.' }),
  }),
});

publicRouter.post('/community', async (req, res, next) => {
  try {
    const parsed = communitySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid community registration' });
      return;
    }

    const d = parsed.data;
    const { rows } = await query(
      `INSERT INTO community_members (full_name, email, whatsapp_number, interests, communication_consent, source)
       VALUES ($1, $2, $3, $4::jsonb, TRUE, 'direct')
       ON CONFLICT (email) DO UPDATE SET
         full_name = EXCLUDED.full_name,
         whatsapp_number = EXCLUDED.whatsapp_number,
         interests = EXCLUDED.interests,
         communication_consent = TRUE,
         is_active = TRUE
       RETURNING id, full_name, email, created_at`,
      [d.fullName.trim(), d.email.toLowerCase(), d.whatsappNumber.trim(), JSON.stringify(d.interests)]
    );

    res.status(201).json({
      member: rows[0],
      message: 'You are now part of the AHL Holistic Community for daily Ayurveda, Yoga, and health tips.',
    });
  } catch (err) {
    next(err);
  }
});

const contactSchema = z.object({
  fullName: z.string().min(2).max(150),
  email: z.string().email(),
  phone: z.string().max(30).optional().or(z.literal('')),
  interestedIn: z.string().min(2).max(100),
  message: z.string().min(5).max(3000),
});

publicRouter.post('/contact', async (req, res, next) => {
  try {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please complete all required fields.' });
      return;
    }

    const d = parsed.data;
    const { rows } = await query(
      `INSERT INTO contact_enquiries (full_name, email, phone, interested_in, message)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, created_at`,
      [d.fullName.trim(), d.email.toLowerCase(), d.phone || null, d.interestedIn, d.message.trim()]
    );

    // Non-blocking admin email alert
    void dispatchEnquiryAlert({
      fullName: d.fullName.trim(),
      email: d.email.toLowerCase(),
      phone: d.phone || undefined,
      interestedIn: d.interestedIn,
      message: d.message.trim(),
    }).catch((err) => console.error('Enquiry alert failed:', err));

    res.status(201).json({
      enquiry: rows[0],
      message: 'Thank you for reaching out. Our care coordination team will respond shortly.',
    });
  } catch (err) {
    next(err);
  }
});
