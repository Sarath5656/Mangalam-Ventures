# Mangalam Ventures — Marine Consultancy Website

Premium, animated website for **मंगलम् Ventures – Marine Consultancy Services**, built with Next.js 15 (App Router), TypeScript, Tailwind CSS v4, GSAP + ScrollTrigger, Lenis, Framer Motion and React Three Fiber, with a Supabase-backed enquiry system, email notifications and a password-protected admin dashboard.

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in values (see "Backend setup")
npm run dev                  # http://localhost:3000
```

Without Supabase configured, **development mode** stores enquiries in `.data/enquiries.dev.json` so you can test the form and the admin dashboard locally. In production the API refuses to accept enquiries (HTTP 503) until Supabase or email is configured, so nothing is silently lost.

## Site structure

| Section | Highlights |
|---|---|
| Hero | WebGL point-cloud ocean (mouse-reactive), masked headline reveal, sticky "curtain" transition into About |
| About | Scroll-scrubbed statement, clip-path image reveal + parallax, animated counters, mission/vision, values |
| **The Voyage** | Pinned scroll-driven 3D scene: procedural cargo ship sails the ocean, pitches/rolls on the waves, leaves a wake; camera sweeps around it; night → dawn lighting. Chapters: *Your Journey → Our Support → A Brighter Tomorrow* |
| Services | 9 services from the flyer; 3D tilt cards, shared-element expand into a detail panel, "Enquire" pre-selects the form |
| How we work | Pinned horizontal scroll with 3D card rotation (swipeable row on mobile) |
| Certificate Verification | INDOS explainer, step-by-step guide, record-type tabs, **Verify Certificate – DG Shipping** button (new tab), clear official vs consultancy distinction |
| Gallery | Filterable masonry, reveal animations, keyboard/swipe lightbox |
| Enquiry | Validated form, honeypot + timing + rate-limit + optional Turnstile, loading/success/error states |
| Contact / Footer | Contact cards, hours, map slot, socials, "Request a Consultation", legal links |

Extra pages: `/services/<slug>` (SEO page per service), `/privacy`, `/terms`, `/admin`, `sitemap.xml`, `robots.txt`.

All motion respects `prefers-reduced-motion` (no smooth scroll, no pinning, static 3D frames). WebGL scenes are lazy-loaded and pause when off-screen.

## Editing content

- **Brand, contact, hours, socials, stats:** `src/content/site.ts`
- **Services (titles, descriptions, inclusions):** `src/content/services.ts`
- **Gallery items:** `src/content/gallery.ts`
- **About copy:** `src/components/sections/About.tsx` (contains a visible *Placeholder* box for founder/experience details)

Values flagged as placeholders (still to be confirmed): office address, business hours, years of experience, number of seafarers assisted, social links (Instagram / Facebook / LinkedIn are hidden until URLs are added), legal page review.

## Images & logo (drop-in asset system)

Put files in `public/assets/…` with these names (`.webp`, `.jpg`, `.jpeg`, `.png`, `.avif` or `.svg`). They are detected automatically at build time — no code changes needed. Until a file exists, a branded placeholder is shown.

| Slot | File |
|---|---|
| Logo (ideally a transparent PNG/SVG) | `public/assets/brand/logo.png` |
| Optional hero background photo | `public/assets/hero/hero.jpg` |
| Optional About photo | `public/assets/hero/about.jpg` |
| Service images | `public/assets/services/<slug>.jpg` — slugs: `e-learning-services`, `sid-services`, `cdc-renewal`, `coc-renewal`, `profile-updates`, `resume-builder`, `basic-fresher-dce`, `cas-2-services`, `indos-certificate-verification` |
| Gallery | `public/assets/gallery/<file>.jpg` as listed in `src/content/gallery.ts` (e.g. `our-services-flyer.jpg`, `thank-you-clients.jpg`, `our-services-new.jpg`, `ganesh-chaturthi.jpg`, `screenshot-1.jpg`) |

Set each gallery item's `width`/`height` to the real image size so aspect ratios are preserved. Images are optimised and lazy-loaded via `next/image`. Rebuild/redeploy after adding files.

## Backend setup

### 1. Supabase (enquiry database)
1. Create a project at supabase.com.
2. SQL Editor → paste `supabase/migrations/0001_enquiries.sql` → Run. (RLS is enabled with no public policies: only the server can read/write.)
3. Project Settings → API: copy the **Project URL** → `SUPABASE_URL` and the **service_role** key → `SUPABASE_SERVICE_ROLE_KEY`.
   The service-role key is used only on the server — never put it in a `NEXT_PUBLIC_` variable.

### 2. Email (notification to you + automatic acknowledgement to the customer)
On every enquiry two emails are sent: full details to `ENQUIRY_NOTIFY_EMAIL` (reply-to = customer), and a "we've received your enquiry and will contact you shortly" confirmation with a reference number to the customer.

**Option A — Gmail (simplest for mangalamventures20@gmail.com)**
1. Turn on 2-Step Verification on the Google account.
2. Google Account → Security → *App passwords* → create one (16 characters).
3. Set `EMAIL_PROVIDER=smtp`, `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER=mangalamventures20@gmail.com`, `SMTP_PASS=<app password>`, `ENQUIRY_FROM_EMAIL=mangalamventures20@gmail.com`, `ENQUIRY_NOTIFY_EMAIL=mangalamventures20@gmail.com`.
   Gmail allows roughly 500 messages/day.

**Option B — Resend** (recommended once you own a domain): verify your domain in Resend, set `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, and `ENQUIRY_FROM_EMAIL=enquiries@your-domain.com`.

Email status is recorded per enquiry (`email_sent`, `ack_sent`) and shown in the admin dashboard. **Email has not been tested with real credentials yet** — after configuring, submit a test enquiry and confirm both emails arrive (check spam).

### 3. Admin dashboard (`/admin`)
Set `ADMIN_USERNAME`, a strong `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` (32+ random characters, e.g. `openssl rand -hex 32`).
Features: sign-in page with brute-force throttling, 8-hour signed httpOnly session, search & filter (status/service), full enquiry details, WhatsApp/email/call shortcuts, status (New / In progress / Closed), internal notes, delete, CSV export. Enquiries can also be viewed in Supabase → Table Editor.

### 4. Optional
- **Cloudflare Turnstile** (extra spam protection): `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`.
- **Google Map**: Google Maps → Share → Embed a map → copy the iframe `src` → `NEXT_PUBLIC_MAP_EMBED_URL`.
- **IP hashing salt**: `IP_HASH_SALT` (any random string).

## DG Shipping verification link

The **Verify Certificate – DG Shipping** button opens the official site `https://www.dgshipping.gov.in/` in a new tab. The official site could not be reached from the development environment, so a deeper verification URL was **not** confirmed and none was invented. If you confirm the exact official verification page, set `NEXT_PUBLIC_DGS_VERIFICATION_URL` (only `dgshipping.gov.in` URLs are accepted). The website never verifies certificates itself.

## Deploy (Vercel)

1. Push this folder to a GitHub repository.
2. vercel.com → *Add New Project* → import the repo (framework auto-detected).
3. Add all environment variables from `.env.example` (Production + Preview), including `NEXT_PUBLIC_SITE_URL=https://your-domain`.
4. Deploy, then add your custom domain under *Settings → Domains*.
5. Test: submit an enquiry → check both emails → sign in at `/admin`.

Any Node 18+ host works too: `npm run build && npm start`.

## Scripts

```bash
npm run dev     # development
npm run build   # production build (type-check + lint)
npm start       # serve production build
npm run lint
```
