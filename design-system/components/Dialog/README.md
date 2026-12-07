Modal built on the native `<dialog>` with a shadcn-style anatomy: overlay, centred panel, close ✕, header with icon, body, footer.

- `<dialog class="sd-dialog"><div class="sd-content">` + `.sd-close`, `.sd-header` (`.sd-icon`, `.sd-title`, `.sd-desc`), body, `.sd-footer`.
- Overlay `overlay` (50% black); panel `bg`, `line` border, `radius`, `shadow-dialog`, 24px padding, max 32rem.
- Opens with a 200ms fade + zoom from 95%. Under 640px the header centres and footer buttons stack full width.
- Use `showModal()` for the focus trap and Esc; label with `aria-labelledby`/`aria-describedby`.
