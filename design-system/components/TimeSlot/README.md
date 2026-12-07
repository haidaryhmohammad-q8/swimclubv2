Session tile showing time, seats left and level, in an auto-fill grid (min 170px).

- `<button class="slot" aria-pressed="…"><span class="time">16:00 – 17:00</span><span class="seats [low|none]">6 seats left</span><span class="lvl">Beginner</span></button>` inside `.slot-grid`.
- Seats line: `green-dark` normally, `warn` when 2 or fewer (`.low`), `danger` and “Full” when none (`.none`, button `disabled`).
- Selected: cyan border, `cyan-soft` fill, 1px inset cyan ring. Ended or full: 55% opacity on `surface`.
- Always show the exact seat count; parents decide on it.
