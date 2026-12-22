import express from 'express';
import { env } from './config/env.js';
import { pool } from './db/pool.js';
import { apiRateLimiter, corsMiddleware, errorHandler, securityHeaders } from './middleware/security.js';
import { adminRouter } from './routes/admin.js';
import { authRouter } from './routes/auth.js';
import { bookingsRouter } from './routes/bookings.js';
import { publicRouter } from './routes/public.js';
import { webhooksRouter } from './routes/webhooks.js';
import { processDueReminders } from './services/scheduler.js';

export const app = express();

app.set('trust proxy', 1);
app.use(securityHeaders);
app.use(corsMiddleware);

// Webhook route MUST receive raw buffer body BEFORE express.json()
app.use('/api/webhooks', express.raw({ type: 'application/json' }), webhooksRouter);

app.use(express.json({ limit: '1mb' }));
app.use('/api', apiRateLimiter);

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
  } catch {
    res.status(503).json({ status: 'degraded', database: 'disconnected' });
  }
});

// Vercel Cron / External Cron endpoint for automated WhatsApp & Email reminders
app.get('/api/cron/reminders', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (env.isProd || env.scheduler.cronSecret) {
    if (!env.scheduler.cronSecret || authHeader !== `Bearer ${env.scheduler.cronSecret}`) {
      res.status(401).json({ error: 'Unauthorized cron trigger' });
      return;
    }
  }
  const result = await processDueReminders();
  res.json({ ok: true, ...result, timestamp: new Date().toISOString() });
});

app.use('/api/public', publicRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);

app.use(errorHandler);
