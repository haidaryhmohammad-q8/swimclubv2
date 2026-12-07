Pill-shaped buttons; one green CTA per screen, cyan for in-flow steps, outline for back/secondary, ghost-light on the dark hero.

## Markup
`<a|button class="btn btn-cta|btn-primary|btn-outline|btn-ghost-light [btn-lg|btn-sm]">Label</a>`

## Variants
- **btn-cta** — `green` fill, white label, `shadow-cta` glow; hover `green-dark`. The booking action: Book a Session, Pay.
- **btn-primary** — `cyan` fill; hover `cyan-dark`. Continue between steps.
- **btn-outline** — white, navy label, `line` border; hover border `navy`. Back, Copy, Cancel.
- **btn-ghost-light** — transparent, white label and border; only on the navy hero gradient.

## Sizes
Default 46px (`tap-target`), `btn-lg` 54px for hero CTAs, `btn-sm` 38px for the header.

## Rules
- English labels render uppercase with .04em tracking; Arabic labels never do. Write labels in Title Case.
- Disabled: `disabled` or `aria-disabled="true"` → 45% opacity, no shadow.
- On mobile, step-action buttons go full width.
- Contrast flag: white on `green` (2.5:1) and on `cyan` (2.1:1) fail AA — kept from the site.
