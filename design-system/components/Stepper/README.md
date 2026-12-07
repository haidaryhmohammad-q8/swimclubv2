Four-step progress bar for the booking flow: Time → Details → Payment → Confirmed.

- `<ol class="stepper"><li class="done|current"><span class="dot">1</span><span class="lbl">Time</span></li>…</ol>`.
- Dots are 38px Montserrat 800 numerals joined by a 4px track. Done: navy dot and track. Current: cyan dot with a 5px cyan halo. Upcoming: white dot, `line` ring, `muted` label.
- Mark the current step with `aria-current="step"`. The track runs right-to-left in Arabic automatically.
- Contrast flag: white numeral on the cyan current dot is 2.1:1.
