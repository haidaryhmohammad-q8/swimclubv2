# swimclubv2

Little Dolphins Swim Club booking site (children 3–12, Kuwait; Arabic-first RTL, English equal).

## App

Next.js 16 (App Router, plain JavaScript). Run: `npm install` once, then `npm run dev` → http://localhost:3000.
No database or login yet — seats are a stable demo hash (`lib/booking.js` `seatsFor`).

Payments: Tap (`lib/tap.js`, server only). With `TAP_SECRET_KEY=sk_test_…` in `.env.local` (never commit it, the repo is public) the pay step uses Tap's hosted page: `app/api/checkout` prices the booking and creates the charge, `app/api/payment` checks it on return. Without a test key the payment is simulated. Live keys are refused until there is a database and a webhook.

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
