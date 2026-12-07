# Little Dolphins

The design system of the Little Dolphins Swim Club booking site: a bright, safe, pool-side look for parents booking swimming lessons for children aged 3 to 12. Navy is the deep water, cyan the pool, green the go-ahead, orange the warm splash of sun. Everything here is extracted from the site's own code (`styles.css`, `index.html`, `assets/`) with exact values.

## Principles

1. **Calm water, one bright call.** Pages sit on white and `surface`; navy carries structure; each screen has one green `btn-cta` (Book a Session, Pay, Continue). Never two green buttons side by side.
2. **Rounded and friendly.** Every button, badge, toggle and counter is a pill (`radius-pill`); cards use `radius` (14px); choice tiles `radius-chip` (12px). No square corners on interactive things.
3. **Arabic first, English equal.** The site defaults to Arabic, right-to-left. Layout uses logical properties (`margin-inline-start`, `inset-inline-end`) so every component mirrors without extra rules. Numbers, prices, phone numbers and booking IDs are always Montserrat and always left-to-right.
4. **Honest and reassuring.** Parents see seats left, the exact price and any discount before paying. Demo and test states are labelled in amber (`demo-*` tokens), never hidden.
5. **Big targets.** 46px minimum height (`tap-target`) for buttons and inputs; 48px counter buttons. Parents book on phones, often one-handed at the poolside.

## Content fundamentals

**Voice:** a friendly coach talking to a parent. Warm, short, concrete; reassurance through facts (group size, certified coaches, a lifeguard every session), not superlatives.

- Lead with the child and the benefit: “A confident first float”, “Kicking practice with friends”.
- Say the number: “Groups of up to 8”, “2 seats left”, “15% off for every extra sibling”, “in under two minutes — no account needed”.
- Buttons are verbs: **Book a Session**, **Meet the club**, **Continue**. English buttons are uppercase via CSS — write them in Title Case.
- Errors tell the fix: “Enter a valid name (at least 2 letters).” “This session only has 3 seats left — not enough for all children. Reduce the number or choose another time.”
- Eyebrows are playful script lines: “Learn safely… splash happily”.
- Prices are Kuwaiti dinars with three decimals: `8.500 KWD` / `8.500 د.ك`.
- Every string exists in both Arabic and English; Arabic is not a translation afterthought.

## Visual foundations

### Colour

| Role | Token | Use |
| --- | --- | --- |
| Brand ink | `navy`, `navy-deep`, `navy-2` | Titles, selected states, dark panels, links |
| Water accent | `cyan`, `cyan-dark`, `cyan-soft` | Focus, current step, selected tiles, tinted panels |
| Action | `green`, `green-dark` | The single CTA; success and discounts |
| Warmth | `orange` | Headline marker, feature tab, focus outline |
| Ground | `bg`, `surface`, `line` | Page, booking ground, borders |
| Text | `text`, `muted` | Body and secondary text |
| Signal | `danger*`, `warn`, `demo-*`, `success-soft` | Errors, low seats, demo mode |

**Contrast flags (kept from the source, fix when you can):**
- White on `cyan` (2.1:1) — `btn-primary` and the current stepper dot. Use `cyan-dark` for fills behind large text, or navy text on cyan.
- White on `green` (2.5:1) — the CTA. The label is bold 14–15px, which needs 4.5:1. Options: `green-dark` fill with larger type, or `navy-deep` label.
- `cyan` eyebrow text on white (2.1:1) — use it only for large script lines, or switch to `navy-2`.
- `orange` focus outline on white (2.0:1) — below the 3:1 for focus indicators; add a navy inner ring on white grounds.
- `green-dark` (3.3:1) and `warn` (3.5:1) small text on white — keep them bold and large, or darken.

### Type

- **English:** headings in **Playfair Display** 700 (`font-display`), body and UI in **Montserrat** (`font-sans`). Eyebrows use Playfair italic.
- **Arabic:** **Tajawal** for everything (`font-arabic`); headings at weight 800; no italics, no uppercase.
- **Numerals:** Montserrat 800 with `tabular-nums` (`font-numeric`) in both languages: date chips, counters, prices, booking IDs.
- Body is 16px / 1.65. Headings are 1.25 line height. Hero title clamps 32→51px, section titles 26→37px.
- Fonts are hosted on Google Fonts (`Montserrat 400–800`, `Playfair Display 600–700`, `Tajawal 400–800`); there are no local font files.

### Space, shape, depth

- Spacing steps `space-1`…`space-11` (4 → 80px). Cards pad `space-7` (22px); booking steps pad `space-9` (28px) and separate blocks by `space-8` (26px).
- Radii: `radius-field` inputs, `radius-chip` choice tiles, `radius` cards, `radius-pill` all buttons.
- Shadows are navy-tinted and soft (`shadow`, `shadow-sm`). Only the CTA gets a coloured glow (`shadow-cta`).
- Cards carry a thick top border in a brand colour: 10px on feature cards, 6px navy under about-card images; child cards have a 5px cyan inline-start edge.

### Backgrounds and motifs

- The hero is a 160° gradient `navy-deep → navy → hero-teal` with a cyan radial glow and a faint caustic dot pattern, ending in three layered waves (`wave-light`, `wave-mid`, `bg`).
- The promo band is a 120° `navy → navy-2` gradient.
- Waves are the brand motif: the logo, the hero edge and the illustrations all use them.

### Motion

Quick and small: 150ms colour/border transitions, a 1px press on buttons, a 200ms fade-and-zoom (95%→100%) dialog, a 300ms toast slide. All motion is turned off under `prefers-reduced-motion`.

## Iconography

- The site uses **emoji as icons** in feature discs, hero badges and payment tiles (🏊 ⭐ 🛟 👶 🏅 💧 🌐). Keep them decorative (`aria-hidden="true"`) and always next to a text label.
- Functional icons are small inline SVG strokes in `currentColor`: the dialog close ✕ (16px) and the success check (28px in a 52px `success-soft` disc).
- There is no icon library; add new icons as 2px-stroke, round-cap inline SVGs to match.

## Logo and illustrations

- **Logo** (`assets/Logos/logo.svg`): a cyan dolphin leaping over a white and a green wave inside a navy gradient disc. Shown at 40px in the header and 32px in the footer, always beside the wordmark “Little Dolphins” in navy (white on the footer). Don't recolour or crop it.
- **Illustrations** (`assets/Illustrations/`): flat cartoon pool scenes — kids in caps and goggles, kickboards, a coach. Set them on `cyan-soft` or `pool` grounds, at 10:7 in cards and 4:3 in the hero frame (`radius-scene`). Always give them a descriptive alt text in both languages.

## Using it

Load `tokens.css`, then `components/bundle.css`. Set `lang` and `dir` on `<html>` (`lang="ar" dir="rtl"` or `lang="en"`); the stylesheet swaps the font families from that. Components are plain HTML + CSS classes — see each component's guidelines for its markup and states. The consumer supplies the copy in both languages, the booking data and any JavaScript behaviour (selection, counters, dialogs).
