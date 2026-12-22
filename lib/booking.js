/* Booking rules: seats, the sibling discount, prices and validation. Pure functions, no React. */
import { SEASONS, SHIFTS, GROUPS, MAX_CHILDREN } from "./data";
import { T } from "./i18n";

export const emptyBooking = () => ({
  seasonId: null, periodId: null, shiftId: null, groupId: null,
  count: 1, children: [{ name: "", age: "" }],
  parent: { name: "", phone: "", email: "" }, payMethod: "tap"
});

export function makeT(lang) {
  const t = (key, vars) => {
    let s = T[lang][key];
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace("{" + k + "}", v);
    return s;
  };
  t.lang = lang;
  t.L = obj => obj[lang]; // pick the field for this language
  return t;
}

/* Keep number ranges (3–5, 09:00 – 10:00) left-to-right inside Arabic text. */
export const ltr = s => "⁦" + s + "⁩";

export const findSeason = b => SEASONS.find(s => s.id === b.seasonId);
export const findPeriod = b => findSeason(b)?.periods.find(p => p.id === b.periodId);
export const findShift = b => SHIFTS.find(s => s.id === b.shiftId);
export const findGroup = b => GROUPS.find(g => g.id === b.groupId);
export const activeChildren = b => b.children.slice(0, b.count);

/* Demo seat availability (no database yet): stable per season/period/shift/group, 0–8 seats. */
export function seatsFor(b, groupId) {
  if (!b.periodId || !b.shiftId) return null;
  const key = [b.seasonId, b.periodId, b.shiftId, groupId].join("|");
  let x = 7;
  for (const c of key) x = (x * 31 + c.charCodeAt(0)) % 10007;
  return x % 9;
}

export function maxChildren(b) {
  const seats = b.groupId ? seatsFor(b, b.groupId) : null;
  return Math.max(1, Math.min(MAX_CHILDREN, seats == null ? MAX_CHILDREN : seats));
}

export function withCount(b, n) {
  const children = [...b.children];
  while (children.length < n) children.push({ name: "", age: "" });
  return { ...b, count: n, children };
}

/* After the schedule changes: drop a group that became full, and fit the children into the seats. */
export function normalize(b) {
  let next = b;
  if (next.groupId && seatsFor(next, next.groupId) === 0) next = { ...next, groupId: null };
  if (next.count > maxChildren(next)) next = withCount(next, maxChildren(next));
  return next;
}

/* Sibling discount: 2 children 10% off, 3 or more 15% off. */
export const discountRate = n => (n >= 3 ? 15 : n === 2 ? 10 : 0);

/* Used only in demo mode. With the database, prices come from its services table. */
export const DEMO_PRICES = Object.fromEntries(SEASONS.map(s => [s.id, s.price]));

/* Prices in KWD, worked out in fils (1/1000) so three decimals never drift. start_booking in the database does the same sum. */
export function priceOf(b, prices) {
  const unit = prices[b.seasonId] ?? 0;
  const subFils = Math.round(unit * 1000) * b.count;
  const rate = discountRate(b.count);
  const discFils = Math.round(subFils * rate / 100);
  return { unit, sub: subFils / 1000, disc: discFils / 1000, total: (subFils - discFils) / 1000, rate };
}

export const validName = s => s.trim().replace(/\s/g, "").length >= 2 && /^[\p{L}\s'.-]+$/u.test(s.trim());
export const validPhone = s => /^\d{8}$/.test(s);
export const validEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

export function stepValid(step, b) {
  if (step === 0) return !!b.seasonId;
  if (step === 1) return !!(b.periodId && b.shiftId && b.groupId);
  if (step === 2) return activeChildren(b).every(c => validName(c.name) && c.age);
  if (step === 4) return validName(b.parent.name) && validPhone(b.parent.phone);
  return true;
}
