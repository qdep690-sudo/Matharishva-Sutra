import { env } from '../config/env.js';
import { query } from '../db/pool.js';
import { buildBrandedEmailHtml, sendBrevoEmail } from './email.js';
import { sendWhatsappTemplate } from './whatsapp.js';

interface BookingNotificationRow {
  id: string;
  booking_reference: string;
  receipt_number: string | null;
  case_file_number: string | null;
  category: 'ayurveda' | 'yoga' | 'course';
  service_title_snapshot: string;
  customer_name: string;
  customer_email: string;
  customer_whatsapp: string;
  scheduled_date: string | null;
  scheduled_time: string | null;
  amount_inr: number;
  communication_consent: boolean;
  meeting_link: string | null;
  prescription_text: string | null;
  prescription_notes: string | null;
}

async function getBrandInfo() {
  const { rows } = await query<{ brand_name: string; brand_short_code: string; support_email: string }>(
    'SELECT brand_name, brand_short_code, support_email FROM site_settings WHERE id = 1'
  );
  return (
    rows[0] || {
      brand_name: env.brand.name,
      brand_short_code: env.brand.shortCode,
      support_email: env.brand.supportEmail,
    }
  );
}

async function logNotification(entry: {
  bookingId?: string | null;
  channel: 'whatsapp' | 'email';
  recipientRole: 'customer' | 'admin';
  recipientAddress: string;
  notificationType: string;
  templateOrSubject: string;
  status: 'sent' | 'dry_run' | 'failed' | 'skipped_no_consent';
  providerMessageId?: string;
  errorMessage?: string;
  payload: Record<string, unknown>;
}) {
  await query(
    `INSERT INTO notification_logs (
      booking_id, channel, recipient_role, recipient_address,
      notification_type, template_or_subject, status,
      provider_message_id, error_message, payload
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)`,
    [
      entry.bookingId || null,
      entry.channel,
      entry.recipientRole,
      entry.recipientAddress,
      entry.notificationType,
      entry.templateOrSubject,
      entry.status,
      entry.providerMessageId || null,
      entry.errorMessage || null,
      JSON.stringify(entry.payload),
    ]
  );
}

function formatScheduleLabel(booking: BookingNotificationRow): string {
  if (booking.scheduled_date && booking.scheduled_time) {
    return `${String(booking.scheduled_date).slice(0, 10)} at ${booking.scheduled_time}`;
  }
  if (booking.scheduled_date) {
    return String(booking.scheduled_date).slice(0, 10);
  }
  return 'Confirmed batch schedule (details in receipt)';
}

/**
 * Idempotently dispatches confirmation + receipt via WhatsApp & Email to Customer and Admin.
 * Atomic UPDATE on confirmation_notified_at guarantees zero duplicate confirmations
 * when both checkout verify and Razorpay webhook fire.
 */
export async function dispatchBookingConfirmation(bookingId: string) {
  const { rows: claimed } = await query<BookingNotificationRow>(
    `UPDATE bookings
     SET confirmation_notified_at = NOW(), updated_at = NOW()
     WHERE id = $1 AND confirmation_notified_at IS NULL AND payment_status = 'paid'
     RETURNING id, booking_reference, receipt_number, case_file_number, category,
               service_title_snapshot, customer_name, customer_email, customer_whatsapp,
               scheduled_date::text, scheduled_time, amount_inr, communication_consent,
               meeting_link, prescription_text, prescription_notes`,
    [bookingId]
  );

  if (claimed.length === 0) {
    return { alreadyNotifiedOrUnpaid: true };
  }

  const booking = claimed[0];
  const brand = await getBrandInfo();
  const scheduleLabel = formatScheduleLabel(booking);
  const meetLabel = booking.meeting_link || 'Will be shared prior to session';
  const receiptUrl = `${env.frontendUrl}/book?receipt=${encodeURIComponent(booking.booking_reference)}`;
  const isFreeFollowUp = booking.amount_inr === 0;
  const amountDisplay = isFreeFollowUp
    ? '₹0 INR (Free follow-up within 1 month)'
    : `₹${booking.amount_inr.toLocaleString('en-IN')} INR (Verified)`;
  const waAmountDisplay = isFreeFollowUp
    ? 'Free (within 1 month)'
    : `INR ${booking.amount_inr.toLocaleString('en-IN')}`;

  // 1. Customer Notifications (WhatsApp + Email ONLY if consent granted)
  if (booking.communication_consent) {
    const waRes = await sendWhatsappTemplate({
      toPhone: booking.customer_whatsapp,
      templateName: env.whatsapp.templateBookingConfirm,
      bodyParameters: [
        booking.customer_name,
        booking.booking_reference,
        booking.service_title_snapshot,
        scheduleLabel,
        waAmountDisplay,
        meetLabel,
      ],
    });
    await logNotification({
      bookingId: booking.id,
      channel: 'whatsapp',
      recipientRole: 'customer',
      recipientAddress: booking.customer_whatsapp,
      notificationType: 'booking_confirmation',
      templateOrSubject: env.whatsapp.templateBookingConfirm,
      status: waRes.status,
      providerMessageId: waRes.messageId,
      errorMessage: waRes.error,
      payload: waRes.payload,
    });

    const subject = isFreeFollowUp
      ? `Follow-Up Confirmed (${booking.booking_reference}) — ${brand.brand_name}`
      : `Booking Confirmed & Receipt (${booking.booking_reference}) — ${brand.brand_name}`;
    const emailHtml = buildBrandedEmailHtml({
      brandName: brand.brand_name,
      shortCode: brand.brand_short_code,
      heading: isFreeFollowUp ? 'Free Follow-Up Confirmed' : 'Booking & Payment Confirmed',
      greeting: `Namaste ${booking.customer_name},`,
      intro: isFreeFollowUp
        ? `Thank you for booking your follow-up consultation with ${brand.brand_name}. Your booking is confirmed with no fee (within 1 month of your first consultation).`
        : `Thank you for your booking with ${brand.brand_name}. Your payment has been verified and your booking receipt details are below.`,
      rows: [
        { label: 'Booking Reference', value: booking.booking_reference },
        { label: 'Receipt Number', value: booking.receipt_number || 'Issued' },
        ...(booking.case_file_number ? [{ label: 'Case File ID', value: booking.case_file_number }] : []),
        { label: 'Selected Service', value: booking.service_title_snapshot },
        { label: 'Session Date & Time', value: scheduleLabel },
        { label: isFreeFollowUp ? 'Fee' : 'Amount Paid', value: amountDisplay },
        { label: 'Online Joining Link', value: booking.meeting_link || 'Shared in reminder prior to session' },
      ],
      ctaLabel: 'View Printable Receipt',
      ctaUrl: receiptUrl,
    });

    const emailRes = await sendBrevoEmail({
      toEmail: booking.customer_email,
      toName: booking.customer_name,
      subject,
      htmlContent: emailHtml,
    });
    await logNotification({
      bookingId: booking.id,
      channel: 'email',
      recipientRole: 'customer',
      recipientAddress: booking.customer_email,
      notificationType: 'booking_confirmation',
      templateOrSubject: subject,
      status: emailRes.status,
      providerMessageId: emailRes.messageId,
      errorMessage: emailRes.error,
      payload: emailRes.payload,
    });
  } else {
    await logNotification({
      bookingId: booking.id,
      channel: 'whatsapp',
      recipientRole: 'customer',
      recipientAddress: booking.customer_whatsapp,
      notificationType: 'booking_confirmation',
      templateOrSubject: env.whatsapp.templateBookingConfirm,
      status: 'skipped_no_consent',
      payload: { reason: 'Customer did not grant communication consent' },
    });
    await logNotification({
      bookingId: booking.id,
      channel: 'email',
      recipientRole: 'customer',
      recipientAddress: booking.customer_email,
      notificationType: 'booking_confirmation',
      templateOrSubject: 'Booking Confirmation',
      status: 'skipped_no_consent',
      payload: { reason: 'Customer did not grant communication consent' },
    });
  }

  // 2. Admin Alert Notifications (WhatsApp + Email)
  if (env.whatsapp.adminNumber) {
    const adminWa = await sendWhatsappTemplate({
      toPhone: env.whatsapp.adminNumber,
      templateName: env.whatsapp.templateAdminAlert,
      bodyParameters: [
        booking.booking_reference,
        booking.customer_name,
        booking.service_title_snapshot,
        scheduleLabel,
        waAmountDisplay,
      ],
    });
    await logNotification({
      bookingId: booking.id,
      channel: 'whatsapp',
      recipientRole: 'admin',
      recipientAddress: env.whatsapp.adminNumber,
      notificationType: 'admin_alert',
      templateOrSubject: env.whatsapp.templateAdminAlert,
      status: adminWa.status,
      providerMessageId: adminWa.messageId,
      errorMessage: adminWa.error,
      payload: adminWa.payload,
    });
  }

  const adminEmailAddress = env.brevo.adminEmail || brand.support_email;
  const adminSubject = isFreeFollowUp
    ? `[New Free Follow-Up] ${booking.booking_reference} — ${booking.service_title_snapshot}`
    : `[New Paid Booking] ${booking.booking_reference} — ${booking.service_title_snapshot}`;
  const adminHtml = buildBrandedEmailHtml({
    brandName: brand.brand_name,
    shortCode: brand.brand_short_code,
    heading: isFreeFollowUp ? 'New Free Follow-Up Booking' : 'New Verified Booking Alert',
    greeting: 'Hello Admin Team,',
    intro: isFreeFollowUp
      ? 'A returning patient booked a complimentary follow-up within 1 month of their completed first consultation.'
      : 'A customer payment has been verified on Razorpay. Please review the schedule and case-file details in the Admin Portal.',
    rows: [
      { label: 'Booking Reference', value: booking.booking_reference },
      { label: 'Customer Name', value: booking.customer_name },
      { label: 'Customer Email', value: booking.customer_email },
      { label: 'Customer WhatsApp', value: booking.customer_whatsapp },
      { label: 'Service', value: booking.service_title_snapshot },
      { label: 'Date & Time', value: scheduleLabel },
      { label: isFreeFollowUp ? 'Fee' : 'Amount Paid', value: amountDisplay },
      { label: 'Communication Consent', value: booking.communication_consent ? 'Granted' : 'Not granted' },
    ],
  });
  const adminEmailRes = await sendBrevoEmail({
    toEmail: adminEmailAddress,
    toName: 'Platform Admin',
    subject: adminSubject,
    htmlContent: adminHtml,
  });
  await logNotification({
    bookingId: booking.id,
    channel: 'email',
    recipientRole: 'admin',
    recipientAddress: adminEmailAddress,
    notificationType: 'admin_alert',
    templateOrSubject: adminSubject,
    status: adminEmailRes.status,
    providerMessageId: adminEmailRes.messageId,
    errorMessage: adminEmailRes.error,
    payload: adminEmailRes.payload,
  });

  return { alreadyNotifiedOrUnpaid: false };
}

export async function dispatchPrescriptionNotification(bookingId: string) {
  const { rows } = await query<BookingNotificationRow>(
    `SELECT id, booking_reference, receipt_number, case_file_number, category,
            service_title_snapshot, customer_name, customer_email, customer_whatsapp,
            scheduled_date::text, scheduled_time, amount_inr, communication_consent,
            meeting_link, prescription_text, prescription_notes
     FROM bookings WHERE id = $1`,
    [bookingId]
  );
  if (rows.length === 0) throw new Error('Booking not found');
  const booking = rows[0];
  const brand = await getBrandInfo();

  if (!booking.communication_consent) {
    throw new Error('Customer has not granted WhatsApp/Email communication consent.');
  }

  const waRes = await sendWhatsappTemplate({
    toPhone: booking.customer_whatsapp,
    templateName: env.whatsapp.templatePrescription,
    bodyParameters: [
      booking.customer_name,
      booking.case_file_number || booking.booking_reference,
      booking.service_title_snapshot,
      (booking.prescription_text || '').slice(0, 400),
    ],
  });
  await logNotification({
    bookingId: booking.id,
    channel: 'whatsapp',
    recipientRole: 'customer',
    recipientAddress: booking.customer_whatsapp,
    notificationType: 'prescription',
    templateOrSubject: env.whatsapp.templatePrescription,
    status: waRes.status,
    providerMessageId: waRes.messageId,
    errorMessage: waRes.error,
    payload: waRes.payload,
  });

  const subject = `Your Ayurveda Consultation Care Plan (${booking.case_file_number || booking.booking_reference}) — ${brand.brand_name}`;
  const html = buildBrandedEmailHtml({
    brandName: brand.brand_name,
    shortCode: brand.brand_short_code,
    heading: 'Consultation Prescription & Care Plan',
    greeting: `Namaste ${booking.customer_name},`,
    intro: 'Your practitioner has updated your digital case file with your personalized care plan and follow-up guidance.',
    rows: [
      { label: 'Case File', value: booking.case_file_number || booking.booking_reference },
      { label: 'Consultation', value: booking.service_title_snapshot },
      { label: 'Care Plan / Prescription', value: (booking.prescription_text || '').replace(/\n/g, '<br/>') },
      ...(booking.prescription_notes ? [{ label: 'Dietary & Follow-up Notes', value: booking.prescription_notes.replace(/\n/g, '<br/>') }] : []),
    ],
  });
  const emailRes = await sendBrevoEmail({
    toEmail: booking.customer_email,
    toName: booking.customer_name,
    subject,
    htmlContent: html,
  });
  await logNotification({
    bookingId: booking.id,
    channel: 'email',
    recipientRole: 'customer',
    recipientAddress: booking.customer_email,
    notificationType: 'prescription',
    templateOrSubject: subject,
    status: emailRes.status,
    providerMessageId: emailRes.messageId,
    errorMessage: emailRes.error,
    payload: emailRes.payload,
  });

  await query('UPDATE bookings SET prescription_sent_at = NOW(), updated_at = NOW() WHERE id = $1', [bookingId]);
  return { whatsapp: waRes.status, email: emailRes.status };
}

export async function dispatchSessionReminder(bookingId: string) {
  const { rows } = await query<BookingNotificationRow>(
    `SELECT id, booking_reference, receipt_number, case_file_number, category,
            service_title_snapshot, customer_name, customer_email, customer_whatsapp,
            scheduled_date::text, scheduled_time, amount_inr, communication_consent,
            meeting_link, prescription_text, prescription_notes
     FROM bookings WHERE id = $1`,
    [bookingId]
  );
  if (rows.length === 0) throw new Error('Booking not found');
  const booking = rows[0];
  if (!booking.communication_consent) return { skipped: true };

  const brand = await getBrandInfo();
  const scheduleLabel = formatScheduleLabel(booking);
  const meetLabel = booking.meeting_link || 'Contact support for joining link';

  const waRes = await sendWhatsappTemplate({
    toPhone: booking.customer_whatsapp,
    templateName: env.whatsapp.templateReminder,
    bodyParameters: [
      booking.customer_name,
      booking.service_title_snapshot,
      scheduleLabel,
      meetLabel,
    ],
  });
  await logNotification({
    bookingId: booking.id,
    channel: 'whatsapp',
    recipientRole: 'customer',
    recipientAddress: booking.customer_whatsapp,
    notificationType: 'reminder',
    templateOrSubject: env.whatsapp.templateReminder,
    status: waRes.status,
    providerMessageId: waRes.messageId,
    errorMessage: waRes.error,
    payload: waRes.payload,
  });

  const subject = `Session Reminder: ${booking.service_title_snapshot} (${booking.booking_reference})`;
  const html = buildBrandedEmailHtml({
    brandName: brand.brand_name,
    shortCode: brand.brand_short_code,
    heading: 'Upcoming Appointment / Session Reminder',
    greeting: `Namaste ${booking.customer_name},`,
    intro: 'This is a gentle reminder for your upcoming scheduled session.',
    rows: [
      { label: 'Booking Reference', value: booking.booking_reference },
      { label: 'Service', value: booking.service_title_snapshot },
      { label: 'Date & Time', value: scheduleLabel },
      { label: 'Joining Link', value: meetLabel },
    ],
    ctaLabel: booking.meeting_link ? 'Join Online Session' : undefined,
    ctaUrl: booking.meeting_link || undefined,
  });
  const emailRes = await sendBrevoEmail({
    toEmail: booking.customer_email,
    toName: booking.customer_name,
    subject,
    htmlContent: html,
  });
  await logNotification({
    bookingId: booking.id,
    channel: 'email',
    recipientRole: 'customer',
    recipientAddress: booking.customer_email,
    notificationType: 'reminder',
    templateOrSubject: subject,
    status: emailRes.status,
    providerMessageId: emailRes.messageId,
    errorMessage: emailRes.error,
    payload: emailRes.payload,
  });

  await query('UPDATE bookings SET reminder_sent_at = NOW(), updated_at = NOW() WHERE id = $1', [bookingId]);
  return { whatsapp: waRes.status, email: emailRes.status };
}

export async function dispatchEnquiryAlert(enquiry: {
  fullName: string;
  email: string;
  phone?: string;
  interestedIn: string;
  message: string;
}) {
  const brand = await getBrandInfo();
  const adminEmail = env.brevo.adminEmail || brand.support_email;
  const subject = `[Website Enquiry] ${enquiry.interestedIn} — ${enquiry.fullName}`;
  const html = buildBrandedEmailHtml({
    brandName: brand.brand_name,
    shortCode: brand.brand_short_code,
    heading: 'New Contact Enquiry Received',
    greeting: 'Hello Admin Team,',
    intro: 'A visitor submitted an enquiry on the Contact Us page.',
    rows: [
      { label: 'Name', value: enquiry.fullName },
      { label: 'Email', value: enquiry.email },
      { label: 'Phone / WhatsApp', value: enquiry.phone || 'Not provided' },
      { label: 'Interested In', value: enquiry.interestedIn },
      { label: 'Message', value: enquiry.message.replace(/\n/g, '<br/>') },
    ],
  });

  const res = await sendBrevoEmail({
    toEmail: adminEmail,
    toName: 'Platform Admin',
    subject,
    htmlContent: html,
  });
  await logNotification({
    channel: 'email',
    recipientRole: 'admin',
    recipientAddress: adminEmail,
    notificationType: 'enquiry_alert',
    templateOrSubject: subject,
    status: res.status,
    providerMessageId: res.messageId,
    errorMessage: res.error,
    payload: res.payload,
  });
}
