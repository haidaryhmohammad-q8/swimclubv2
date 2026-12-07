Tall 78px day tile in a horizontally scrolling, snap-aligned row for picking the session date.

- `<button class="date-chip" aria-pressed="true|false"><span class="dow">Mon</span><span class="day">14</span><span class="mon">Dec</span></button>` inside `.date-scroller`.
- Day numeral in Montserrat 800 navy; weekday and month in `muted`.
- Hover: cyan border. Selected (`aria-pressed="true"`): navy fill, all text white. Closed day: `disabled`, 45% opacity on `surface`, month line replaced with “Closed”.
- The consumer renders the next 14 days and handles selection.
