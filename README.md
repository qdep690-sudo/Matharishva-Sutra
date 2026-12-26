# Matharishva Sutra

Ayurveda, Yoga and Care website.

--

## Features

- **Scroll-Driven Surya Namaskar Hero:** Canvas-rendered 149-frame desktop / 75-frame mobile WebP sequence driven by GSAP ScrollTrigger with kinetic pose typography across 12 Surya Namaskar stops (`SuryaHeroSequence`).
- **Home Sections:** Core discipline marquee strip, Ayurveda Consultations showcase, Live Yoga sessions section, interactive Prakriti (Vata, Pitta, Kapha) accordion, horizontal Courses & Clinical Education showcase, Upcoming Workshops timeline, and Final CTA.
- **Inner Pages & Routes:** Dedicated pages for About (`/about`), Ayurveda (`/ayurveda`), Live Yoga (`/yoga`), Prakriti (`/prakriti`), Courses (`/courses`), Workshops (`/workshops`), Contact (`/contact`), Unified Booking & Razorpay Checkout (`/book`), and a role-based Staff/Admin portal (`/admin`, `/admin/dashboard`).
- **Prakriti Self-Assessment Quiz:** Interactive educational dosha constitution assessment on `/prakriti` backed by `/api/public/prakriti`.
- **Smooth Scrolling & Motion:** Lenis smooth wheel scrolling synchronized with GSAP ScrollTrigger, Framer Motion page transitions, and `ScrollProgressBar`.
- **Responsive & Accessible:** Mobile-specific hero frame sequence (`frames_m`), responsive navigation and layouts, and `prefers-reduced-motion` support via both CSS media queries and Framer Motion's `MotionConfig reducedMotion="user"`.

---

## Tech Stack

- **Frontend:React 19, TypeScript, Vite, Tailwind CSS, React Router DOM, GSAP (ScrollTrigger), Lenis, Framer Motion, Lucide React
- **Backend:** Node.js, Express, TypeScript (`tsx`), PostgreSQL (`pg`), `zod`, `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `node-cron`, `dotenv`
- **Payments & Notifications:** Razorpay (Checkout & Webhooks), Meta WhatsApp Business Cloud API, Brevo Transactional Email API
- **Deployment:** Vercel (`vercel.json` + `api/index.ts` serverless entry)

---

## Getting Started

### Requirements

- Node.js and npm
- PostgreSQL (local instance or Supabase Postgres) if running the backend API locally

### Installation & Local Development

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd yoga-website
   ```

2. **Install dependencies (root npm workspaces):**
   ```bash
   npm install
   ```

3. **Copy `.env.example` to `.env`:**

   - **Bash / macOS / Linux:**
     ```bash
     cp .env.example .env
     ```
   - **PowerShell (Windows):**
     ```powershell
     Copy-Item .env.example .env
     ```

   Fill in your database, Razorpay, WhatsApp, Brevo, and `VITE_*` values in `.env` (and in `frontend/.env` if running Vite standalone, copied from `frontend/.env.example`).

4. **Initialize the database (when running the backend locally):**
   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. **Start the development servers:**
   ```bash
   # Terminal 1 — Backend API (http://localhost:5000)
   npm run dev --workspace=backend

   # Terminal 2 — Frontend Vite dev server (http://localhost:5173)
   npm run dev --workspace=frontend
   ```

   Open `http://localhost:5173` in your browser. Vite proxies `/api` requests to `http://localhost:5000`.

---

## Scripts

| Workspace | Script | Command | Description |
| :--- | :--- | :--- | :--- |
| Root | `npm run build` | `npm run build --workspace=backend && npm run build --workspace=frontend` | Builds both backend TypeScript and frontend Vite bundle |
| Root | `npm run db:migrate` | `npm run db:migrate --workspace=backend` | Runs PostgreSQL schema migrations |
| Root | `npm run db:seed` | `npm run db:seed --workspace=backend` | Seeds initial admin user, settings, practitioners, services, slots, and events |
| `frontend` | `npm run dev` | `vite` | Starts the Vite dev server on `http://localhost:5173` |
| `frontend` | `npm run build` | `tsc -b && vite build` | Type-checks and builds the production frontend to `frontend/dist` |
| `frontend` | `npm run preview` | `vite preview` | Previews the built `frontend/dist` bundle locally |
| `backend` | `npm run dev` | `tsx watch src/index.ts` | Starts the Express API with watch mode on `PORT` (default `5000`) |
| `backend` | `npm run build` | `tsc` | Compiles backend TypeScript to `backend/dist` |
| `backend` | `npm start` | `node dist/index.js` | Runs the compiled backend server |
| `backend` | `npm run db:migrate` | `tsx src/db/migrate.ts` | Executes `backend/src/db/schema.sql` |
| `backend` | `npm run db:seed` | `tsx src/db/seed.ts` | Seeds initial database records |

---

## Environment Variables

> **Security Note:** Variables prefixed with `VITE_` are embedded into the client-side JavaScript bundle by Vite and are **publicly visible in the browser**. Never place private keys, API secrets, database URLs, or passwords in any `VITE_*` variable.

| Variable | Description |
| :--- | :--- |
| `NODE_ENV` | Runtime environment (`development` or `production`) |
| `PORT` | Backend Express server port (defaults to `5000`) |
| `FRONTEND_URL` | Public URL of the frontend application |
| `CORS_ORIGINS` | Comma-separated list of allowed CORS origins |
| `BRAND_NAME` | Full brand name displayed across the platform |
| `BRAND_SHORT_CODE` | Short brand code used in digital case-file references |
| `BRAND_TAGLINE` | Brand tagline returned in public config |
| `SUPPORT_EMAIL` | Public support email address |
| `SUPPORT_PHONE` | Public support phone / WhatsApp desk number |
| `CLINIC_ADDRESS` | Clinic or partner network address |
| `DATABASE_URL` | PostgreSQL connection string |
| `DATABASE_SSL` | Enable SSL for database connections (`true` or `false`) |
| `JWT_SECRET` | Secret used to sign admin/staff JWT tokens (backend only) |
| `JWT_EXPIRES_IN` | JWT token lifetime (e.g. `12h`) |
| `ADMIN_EMAIL` | Initial admin email created by `db:seed` |
| `ADMIN_PASSWORD` | Initial admin password created by `db:seed` (backend only) |
| `ADMIN_NAME` | Initial admin display name created by `db:seed` |
| `RAZORPAY_KEY_ID` | Razorpay Key ID used when creating server-side orders |
| `RAZORPAY_KEY_SECRET` | Razorpay Key Secret for HMAC verification (backend only) |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay Webhook signing secret (backend only) |
| `WHATSAPP_API_VERSION` | Meta Graph API version (e.g. `v21.0`) |
| `WHATSAPP_PHONE_NUMBER_ID` | Meta WhatsApp Business Phone Number ID |
| `WHATSAPP_ACCESS_TOKEN` | Meta Permanent System User Access Token (backend only) |
| `WHATSAPP_TEMPLATE_BOOKING_CONFIRM` | Approved WhatsApp template name for booking confirmations |
| `WHATSAPP_TEMPLATE_REMINDER` | Approved WhatsApp template name for session reminders |
| `WHATSAPP_TEMPLATE_PRESCRIPTION` | Approved WhatsApp template name for Ayurveda prescriptions |
| `WHATSAPP_TEMPLATE_ADMIN_ALERT` | Approved WhatsApp template name for admin booking alerts |
| `WHATSAPP_TEMPLATE_LANG` | WhatsApp template language code (e.g. `en`) |
| `ADMIN_WHATSAPP_NUMBER` | Admin WhatsApp number for booking alerts (digits without `+`) |
| `BREVO_API_KEY` | Brevo transactional email API key (backend only) |
| `BREVO_SENDER_NAME` | Sender display name on outgoing emails |
| `BREVO_SENDER_EMAIL` | Verified sender email address in Brevo |
| `ADMIN_NOTIFICATION_EMAIL` | Admin email address for booking and enquiry alerts |
| `ENABLE_REMINDER_SCHEDULER` | Enable automated reminder cron job (`true` or `false`) |
| `REMINDER_LEAD_HOURS` | Lead time in hours before a session to send reminders |
| `CRON_SECRET` | Bearer secret authorizing `/api/cron/reminders` (backend only) |
| `VITE_API_URL` | Public backend API base URL (defaults to `/api` in code) |
| `VITE_RAZORPAY_KEY_ID` | Public Razorpay Key ID for browser Checkout |
| `VITE_BRAND_NAME` | Public brand name fallback in the React app |

---

## Project Structure

```text
yoga-website/
├── api/
│   └── index.ts
├── backend/
│   ├── src/
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── public/
│   ├── src/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── tsconfig.app.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── vercel.json
```

---

## Hero Animation Assets

The final optimized WebP sequences used by the Surya Namaskar hero (`frontend/public/hero/seq/frames/`, `frontend/public/hero/seq/frames_m/`, and `frontend/public/hero/seq/frames/frames.json`) are committed in git because the live site renders directly from them. Source videos, raw extracted frames, cut clips, and backup folders (`frontend/public/hero/cut/`, `frontend/public/videos/`, `frames_raw/`, `frames_old_backup/`) are excluded via `.gitignore`.

To rebuild the frame sequences from source video:

1. Extract source frames with `ffmpeg` at 12 fps (`-vf fps=12`).
2. Remove backgrounds using `rembg`.
3. Select about 150 evenly spaced frames across the sequence.
4. Apply a common bounding-box crop around the figure and floor baseline (`floorY`).
5. Export optimized WebP sequences for desktop (`frontend/public/hero/seq/frames/`) and mobile (`frontend/public/hero/seq/frames_m/`), along with `frames.json`.

---

## Design System

### Colors

| Token | Hex |
| :--- | :--- |
| Night | `#0C1830` |
| Navy | `#16284C` |
| Cream | `#F4EDE0` |
| Amber | `#FFB547` |
| Terracotta | `#C8643B` |

### Fonts

- **Display:** Bricolage Grotesque
- **Accent:** Fraunces
- **Body / Sans:** DM Sans

---

## Deployment

- **Build command:** `npm run build`
- **Output directory:** `frontend/dist`
- **Vercel routing & serverless API:** Configured in `vercel.json` (routes `/api/*` to `api/index.ts` including `backend/dist/**`, rewrites client routes to `index.html`, and schedules `/api/cron/reminders` daily at `0 8 * * *`).
- **Environment variables:** Set the same variables from `.env.example` in your hosting provider's environment settings before deploying (and ensure `DATABASE_SSL=true` for managed cloud Postgres such as Supabase).

---

## Credits

Made by [Linqway Techniks Pvt. Ltd](https://linqway.com)

© 2026 Matharishva Sutra. All rights reserved.
