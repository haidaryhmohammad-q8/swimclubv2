# swimclubv2

Little Dolphins Swim Club booking site (children 3–12, Kuwait; Arabic-first RTL, English equal).

## App

Next.js 16 (App Router, plain JavaScript). Run: `npm install` once, then `npm run dev` → http://localhost:3000.
Parents need no login; seats are a stable demo hash (`lib/booking.js` `seatsFor`).

Database: Supabase project `swimclubv2` (`rbkkislpscnzzabkblkm`, Mumbai, Pro plan). SQL in `supabase/migrations/`, cron edge function in `supabase/functions/expire-bookings/`. Tables: `services` (the real prices), `bookings`, `payment_events` (audit log, written only by a trigger), `tap_webhooks`, `admins`. All closed to the public; only the server's secret key opens them (`lib/db.js`).

Payments: Tap test mode (`lib/tap.js`, server only). Needs `TAP_SECRET_KEY=sk_test_…` and `SUPABASE_SECRET_KEY=sb_secret_…` in `.env.local` and on Vercel, plus `TAP_SECRET_KEY` in Supabase's Edge Function secrets. Never commit them, the repo is public. Without both keys the payment is simulated; live keys are refused.
- `payment_status`: pending → paid | failed | expired (→ refunded). Only `apply_tap_status`, `expire_booking` and `apply_refund_status` in the database change it; paid beats failed/expired.
- `api/checkout` (one `attemptKey` per attempt, so a double tap makes one charge), `api/webhook` (signature checked, repeats harmless), `api/payment` (asks Tap on return). The cron runs every 5 minutes and asks Tap before expiring a booking.
- `/admin` (`components/AdminPanel.jsx`, copy in `lib/admin-i18n.js`, routes in `app/api/admin/`): bookings, payment history, full refunds through Tap. Login is a Supabase Auth user that is also listed in `admins` (`lib/admin.js`); an account alone opens nothing. A refund is `start_refund` → Tap → `apply_refund_status`; the webhook and the cron finish slow ones.
- `lib/live.js`: the page listens for status changes and then re-reads from our server.

Code: public GitHub repo https://github.com/haidaryhmohammad-q8/swimclubv2 (`main`).
Live: https://swimclubv2.vercel.app — Vercel is connected to the repo, so every push to `main` deploys to production automatically (other branches get preview URLs).

- `app/` — layout (loads design-system CSS, Arabic RTL by default) and the single page.
- `components/` — SeasonCard, Chips (Chip/ChipGroup), ChildStepper, DiscountBadge, PayButton, ConfirmationToast (+ `useToast`), plus ProgressStepper, Field, Money, SiteHeader, BookingSteps (the 6 screens) and BookingFlow (state + journey).
- `lib/` — `data.js` (seasons/periods/shifts/groups/pay methods), `i18n.js` (all copy, AR + EN), `booking.js` (pricing, sibling discount 2 kids 10% / 3+ 15%, validation).
- `public/assets/` — copies of the design-system logo and illustrations.

## Design system

All UI must follow the Little Dolphins design system in `design-system/`:

- Start with `design-system/README.md` (brand book: principles, voice, colour, type, motion, iconography).
- Tokens: `design-system/tokens.json` (source of truth) → `design-system/tokens.css` (CSS custom properties). Use tokens, never raw hex values.
- Components: `design-system/components/bundle.css` plus `components/<Name>/README.md` (guidelines) and `preview.html` (reference markup). Previews reference assets as `/_blob/<id>`; locally use `design-system/assets/...` instead.
- Assets: `design-system/assets/Logos/logo.svg`, `design-system/assets/Illustrations/*.svg`.
- Showcase: open `design-system/index.html` to see every component live (with AR/EN toggle).

Key rules: one green `btn-cta` per screen; pills for all buttons; logical CSS properties so layouts mirror in RTL; numbers/prices/IDs in `.num` (Montserrat, LTR); prices as `8.500 KWD`; 46px min tap targets; every string in Arabic and English.

Source artifact: https://claude.ai/artifact/FH45WoMzMW59nqgYZCXQi3
