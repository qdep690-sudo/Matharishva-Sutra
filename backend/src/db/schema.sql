-- ==============================================================================
-- Matharishva Sutra — PostgreSQL / Supabase Schema
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users (Admin & Staff role-based auth; customers don't require OTP login)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  whatsapp_number VARCHAR(30),
  password_hash TEXT,
  role VARCHAR(30) NOT NULL DEFAULT 'customer' CHECK (role IN ('admin', 'doctor', 'instructor', 'customer')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Configurable Site Settings (single-row config table)
CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name VARCHAR(150) NOT NULL DEFAULT 'Matharishva Sutra',
  brand_short_code VARCHAR(20) NOT NULL DEFAULT 'AHL',
  tagline VARCHAR(300) NOT NULL DEFAULT 'Integrative Ayurveda, Live Yoga & Holistic Healthcare',
  support_email VARCHAR(255) NOT NULL DEFAULT 'care@yourdomain.com',
  support_phone VARCHAR(50) NOT NULL DEFAULT '+91 98000 00000',
  clinic_address TEXT NOT NULL DEFAULT 'Online Consultations & Partner Wellness Centres, India',
  consultation_hours VARCHAR(200) NOT NULL DEFAULT 'Mon - Sat · 7:00 AM to 8:00 PM IST',
  medical_disclaimer TEXT NOT NULL DEFAULT 'Educational wellness tools such as the Prakriti self-assessment do not constitute a medical diagnosis. Please consult a qualified Ayurveda physician for clinical evaluation.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Practitioners (Ayurveda Doctors & Yoga Instructors)
CREATE TABLE IF NOT EXISTS practitioners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(150) NOT NULL,
  role_type VARCHAR(30) NOT NULL CHECK (role_type IN ('ayurveda_doctor', 'yoga_instructor', 'both')),
  title_subtitle VARCHAR(200) NOT NULL,
  specialization TEXT NOT NULL,
  bio TEXT NOT NULL,
  languages VARCHAR(150) NOT NULL DEFAULT 'English, Hindi',
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Unified Services Catalog (Ayurveda Consultations, Live Yoga Sessions, Courses & Workshops)
CREATE TABLE IF NOT EXISTS services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(120) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(30) NOT NULL CHECK (category IN ('ayurveda', 'yoga', 'course')),
  sub_category VARCHAR(60) NOT NULL DEFAULT 'general',
  audience_tag VARCHAR(100),
  short_description TEXT NOT NULL,
  full_description TEXT NOT NULL,
  image_url TEXT,
  fee_inr INTEGER NOT NULL CHECK (fee_inr >= 0),
  billing_type VARCHAR(30) NOT NULL DEFAULT 'one_time' CHECK (billing_type IN ('one_time', 'per_session', 'monthly', 'quarterly')),
  duration_label VARCHAR(100) NOT NULL,
  eligibility TEXT,
  schedule_summary VARCHAR(200),
  curriculum JSONB NOT NULL DEFAULT '[]'::jsonb,
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  requires_slot BOOLEAN NOT NULL DEFAULT FALSE,
  requires_health_form BOOLEAN NOT NULL DEFAULT FALSE,
  requires_consultation_first BOOLEAN NOT NULL DEFAULT FALSE,
  requires_guardian_consent BOOLEAN NOT NULL DEFAULT FALSE,
  requires_company_details BOOLEAN NOT NULL DEFAULT FALSE,
  trainer_id UUID REFERENCES practitioners(id) ON DELETE SET NULL,
  default_meet_link TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_services_category_active ON services(category, is_active);

-- Non-destructive multi-currency & optional yoga add-on pricing columns
ALTER TABLE services ADD COLUMN IF NOT EXISTS fee_with_yoga_inr INTEGER CHECK (fee_with_yoga_inr IS NULL OR fee_with_yoga_inr >= 0);
ALTER TABLE services ADD COLUMN IF NOT EXISTS fee_sek INTEGER CHECK (fee_sek IS NULL OR fee_sek >= 0);
ALTER TABLE services ADD COLUMN IF NOT EXISTS fee_with_yoga_sek INTEGER CHECK (fee_with_yoga_sek IS NULL OR fee_with_yoga_sek >= 0);

-- 5. Availability Slots (for Consultations & Personal Sessions)
CREATE TABLE IF NOT EXISTS availability_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category VARCHAR(30) NOT NULL CHECK (category IN ('ayurveda', 'yoga', 'course')),
  service_id UUID REFERENCES services(id) ON DELETE CASCADE,
  practitioner_id UUID REFERENCES practitioners(id) ON DELETE SET NULL,
  slot_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  max_capacity INTEGER NOT NULL DEFAULT 1,
  booked_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (slot_date, start_time, practitioner_id, category)
);

CREATE INDEX IF NOT EXISTS idx_slots_lookup ON availability_slots(category, slot_date, is_active);

-- 6. Central Unified Bookings & AHL Patient Case Files
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference VARCHAR(40) UNIQUE NOT NULL,
  receipt_number VARCHAR(40) UNIQUE,
  case_file_number VARCHAR(40) UNIQUE,
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  category VARCHAR(30) NOT NULL CHECK (category IN ('ayurveda', 'yoga', 'course')),
  service_title_snapshot VARCHAR(200) NOT NULL,
  customer_name VARCHAR(150) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  customer_whatsapp VARCHAR(30) NOT NULL,
  slot_id UUID REFERENCES availability_slots(id) ON DELETE SET NULL,
  scheduled_date DATE,
  scheduled_time VARCHAR(50),
  practitioner_id UUID REFERENCES practitioners(id) ON DELETE SET NULL,
  amount_inr INTEGER NOT NULL CHECK (amount_inr >= 0),
  currency VARCHAR(10) NOT NULL DEFAULT 'INR',
  payment_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'cancelled', 'refunded')),
  booking_status VARCHAR(20) NOT NULL DEFAULT 'awaiting_payment' CHECK (booking_status IN ('awaiting_payment', 'confirmed', 'completed', 'cancelled')),
  communication_consent BOOLEAN NOT NULL DEFAULT FALSE,
  is_first_time_prakriti BOOLEAN NOT NULL DEFAULT FALSE,
  intake_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  meeting_link TEXT,
  prescription_text TEXT,
  prescription_notes TEXT,
  prescription_sent_at TIMESTAMPTZ,
  confirmation_notified_at TIMESTAMPTZ,
  reminder_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(payment_status, booking_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_email ON bookings(customer_email);
CREATE INDEX IF NOT EXISTS idx_bookings_schedule ON bookings(scheduled_date, booking_status);

-- 7. Razorpay Payment Orders & Transactions
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  razorpay_order_id VARCHAR(100) UNIQUE NOT NULL,
  razorpay_payment_id VARCHAR(100) UNIQUE,
  razorpay_signature VARCHAR(255),
  amount_paise INTEGER NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'INR',
  status VARCHAR(30) NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'authorized', 'captured', 'failed', 'cancelled', 'refunded')),
  method VARCHAR(50),
  error_code VARCHAR(80),
  error_description TEXT,
  webhook_event_id VARCHAR(120),
  raw_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_booking ON payments(booking_id);

-- 8. Educational Prakriti Assessments
CREATE TABLE IF NOT EXISTS prakriti_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name VARCHAR(150),
  customer_email VARCHAR(255),
  vata_score INTEGER NOT NULL,
  pitta_score INTEGER NOT NULL,
  kapha_score INTEGER NOT NULL,
  dominant_dosha VARCHAR(50) NOT NULL,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Blogs (Ayurveda & Yoga Articles)
CREATE TABLE IF NOT EXISTS blogs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(150) UNIQUE NOT NULL,
  title VARCHAR(250) NOT NULL,
  category VARCHAR(30) NOT NULL CHECK (category IN ('ayurveda', 'yoga')),
  target_audience VARCHAR(100) NOT NULL DEFAULT 'General Wellness & Clinicians',
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  cover_image TEXT,
  author_name VARCHAR(150) NOT NULL,
  read_time_minutes INTEGER NOT NULL DEFAULT 5,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Workshops & Events
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(150) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  event_type VARCHAR(80) NOT NULL DEFAULT 'Workshop',
  event_date DATE,
  time_label VARCHAR(100) NOT NULL DEFAULT 'To be announced',
  mode VARCHAR(80) NOT NULL DEFAULT 'Online · Google Meet',
  fee_inr INTEGER NOT NULL DEFAULT 0,
  description TEXT NOT NULL,
  linked_service_id UUID REFERENCES services(id) ON DELETE SET NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Holistic Community Members (Join AHL)
CREATE TABLE IF NOT EXISTS community_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  whatsapp_number VARCHAR(30) NOT NULL,
  interests JSONB NOT NULL DEFAULT '["ayurveda_tips", "yoga_tips", "daily_health"]'::jsonb,
  communication_consent BOOLEAN NOT NULL DEFAULT TRUE,
  source VARCHAR(30) NOT NULL DEFAULT 'direct' CHECK (source IN ('direct', 'yoga_subscriber')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Contact Enquiries
CREATE TABLE IF NOT EXISTS contact_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(30),
  interested_in VARCHAR(100) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. WhatsApp & Email Notification Logs (No SMS)
CREATE TABLE IF NOT EXISTS notification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  channel VARCHAR(20) NOT NULL CHECK (channel IN ('whatsapp', 'email')),
  recipient_role VARCHAR(20) NOT NULL CHECK (recipient_role IN ('customer', 'admin')),
  recipient_address VARCHAR(255) NOT NULL,
  notification_type VARCHAR(50) NOT NULL,
  template_or_subject VARCHAR(255) NOT NULL,
  status VARCHAR(30) NOT NULL CHECK (status IN ('sent', 'dry_run', 'failed', 'skipped_no_consent')),
  provider_message_id VARCHAR(200),
  error_message TEXT,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notification_logs_created ON notification_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notification_logs_booking ON notification_logs(booking_id);
