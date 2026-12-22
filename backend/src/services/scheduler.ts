import cron from 'node-cron';
import { env } from '../config/env.js';
import { query } from '../db/pool.js';
import { dispatchSessionReminder } from './notifications.js';

export async function processDueReminders(): Promise<{ processed: number }> {
  const leadHours = env.scheduler.leadHours;
  let processed = 0;
  try {
    const { rows } = await query<{ id: string }>(
      `SELECT id FROM bookings
       WHERE payment_status = 'paid'
         AND booking_status = 'confirmed'
         AND communication_consent = TRUE
         AND reminder_sent_at IS NULL
         AND scheduled_date IS NOT NULL
         AND scheduled_date >= CURRENT_DATE
         AND scheduled_date <= (CURRENT_DATE + ($1::int || ' hours')::interval)::date
       LIMIT 25`,
      [leadHours]
    );

    for (const row of rows) {
      await dispatchSessionReminder(row.id);
      processed += 1;
    }
  } catch (err) {
    console.error('[Reminder Scheduler] Error checking reminders:', err);
  }
  return { processed };
}

export function startReminderScheduler() {
  if (!env.scheduler.enabled) return;
  // Runs every 15 minutes
  cron.schedule('*/15 * * * *', () => {
    void processDueReminders();
  });
  console.log(`[Scheduler] Automated WhatsApp/Email reminder job active (${env.scheduler.leadHours}h window).`);
}
