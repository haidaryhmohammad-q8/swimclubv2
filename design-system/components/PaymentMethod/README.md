Radio tile for a payment option: native radio, emoji, name and one-line description.

- `<label class="pay-method"><input type="radio"><span class="pm-icon">…</span><span class="pm-text"><span class="pm-name">KNET</span><span class="pm-desc">…</span></span></label>` in `.pay-methods` (2 columns, 4 from 760px, 1 under 420px).
- Checked tile: cyan border on `cyan-soft` (via `:has(input:checked)`); radio accent is navy.
- While no gateway is connected, show the demo banner above the tiles (see Alert).
