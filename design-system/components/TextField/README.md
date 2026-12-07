Labelled input or select, 46px tall, with an inline error line; children are grouped in a cyan-edged child card.

- `<div class="field"><label>…</label><input>|<select><div class="err">…</div></div>`; pair fields in `.form-row` (2fr 1fr), one column under 560px.
- Border 1.5px `line`, `radius-field`. Focus: cyan border + `ring-cyan` halo. Invalid (`aria-invalid="true"`): `danger` border on `danger-soft`, message in `danger` 13px.
- `.child-card`: `line` border, 5px `cyan` inline-start edge, navy “Child n” title.
- Error messages say how to fix the value.
