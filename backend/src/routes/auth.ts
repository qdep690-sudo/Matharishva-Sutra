import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { requireAuth, signAuthToken } from '../middleware/auth.js';
import { authRateLimiter } from '../middleware/security.js';

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

authRouter.post('/login', authRateLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Valid email and password are required.' });
      return;
    }

    const { email, password } = parsed.data;
    const { rows } = await query<{
      id: string;
      full_name: string;
      email: string;
      password_hash: string | null;
      role: 'admin' | 'doctor' | 'instructor' | 'customer';
      is_active: boolean;
    }>(
      'SELECT id, full_name, email, password_hash, role, is_active FROM users WHERE email = $1',
      [email.toLowerCase().trim()]
    );

    if (rows.length === 0 || !rows[0].is_active || !rows[0].password_hash) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    const user = rows[0];
    const passwordHash = user.password_hash!;
    if (!['admin', 'doctor', 'instructor'].includes(user.role)) {
      res.status(403).json({ error: 'Portal access restricted to authorized staff.' });
      return;
    }

    const valid = await bcrypt.compare(password, passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    const token = signAuthToken({
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
    });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});
