import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const isProd = process.env.NODE_ENV === 'production';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT || 5000),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  corsOrigins: (process.env.CORS_ORIGINS || process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),

  brand: {
    name: process.env.BRAND_NAME || 'Matharishva Sutra',
    shortCode: process.env.BRAND_SHORT_CODE || 'AHL',
    tagline: process.env.BRAND_TAGLINE || 'Integrative Ayurveda, Live Yoga & Holistic Healthcare',
    supportEmail: process.env.SUPPORT_EMAIL || 'care@yourdomain.com',
    supportPhone: process.env.SUPPORT_PHONE || '+91 98000 00000',
    clinicAddress: process.env.CLINIC_ADDRESS || 'Online Consultations & Partner Wellness Centres, India',
  },

  databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/yoga_ayurveda_db',
  databaseSsl: process.env.DATABASE_SSL === 'true',

  jwtSecret: process.env.JWT_SECRET || 'dev-only-insecure-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',

  adminSeed: {
    email: process.env.ADMIN_EMAIL || 'admin@yourdomain.com',
    password: process.env.ADMIN_PASSWORD || 'ChangeMeStrongPassword!123',
    name: process.env.ADMIN_NAME || 'Platform Administrator',
  },

  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  },

  whatsapp: {
    apiVersion: process.env.WHATSAPP_API_VERSION || 'v21.0',
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
    templateBookingConfirm: process.env.WHATSAPP_TEMPLATE_BOOKING_CONFIRM || 'booking_confirmation_ahl',
    templateReminder: process.env.WHATSAPP_TEMPLATE_REMINDER || 'session_reminder_ahl',
    templatePrescription: process.env.WHATSAPP_TEMPLATE_PRESCRIPTION || 'ayurveda_prescription_ahl',
    templateAdminAlert: process.env.WHATSAPP_TEMPLATE_ADMIN_ALERT || 'admin_booking_alert_ahl',
    templateLang: process.env.WHATSAPP_TEMPLATE_LANG || 'en',
    adminNumber: process.env.ADMIN_WHATSAPP_NUMBER || '',
  },

  brevo: {
    apiKey: process.env.BREVO_API_KEY || '',
    senderName: process.env.BREVO_SENDER_NAME || 'Matharishva Sutra Care',
    senderEmail: process.env.BREVO_SENDER_EMAIL || 'care@yourdomain.com',
    adminEmail: process.env.ADMIN_NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL || 'admin@yourdomain.com',
  },

  scheduler: {
    enabled: process.env.ENABLE_REMINDER_SCHEDULER !== 'false',
    leadHours: Number(process.env.REMINDER_LEAD_HOURS || 24),
    cronSecret: process.env.CRON_SECRET || '',
  },
};
