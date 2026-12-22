/* The bookings database (Supabase), server side only: never import this from a client component.
   SUPABASE_SECRET_KEY can read and write everything, so it lives in .env.local and on Vercel, never in the repo. */
import { SUPABASE_URL } from "./supabase-public";

const key = () => process.env.SUPABASE_SECRET_KEY?.trim() || "";
export const dbReady = () => /^(sb_secret_|eyJ)/.test(key());

async function rest(path, init) {
  const k = key();
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: k, ...(k.startsWith("eyJ") ? { Authorization: `Bearer ${k}` } : {}), "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
    signal: AbortSignal.timeout(10000)
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Database ${res.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}
const rpc = (name, args) => rest("rpc/" + name, { method: "POST", body: JSON.stringify(args) });

/* { winter: 45, … } — KWD per child, for the services that are open for booking */
export async function getPrices() {
  const rows = await rest("services?select=id,price&active=is.true");
  return Object.fromEntries(rows.map(s => [s.id, Number(s.price)]));
}

/* The same attemptKey always gives back the same booking. */
export const startBooking = (attemptKey, b, parent, payMethod) => rpc("start_booking", {
  p_attempt_key: attemptKey, p_service_id: b.seasonId, p_period_id: b.periodId, p_shift_id: b.shiftId, p_group_id: b.groupId,
  p_children: b.children, p_parent_name: parent.name, p_parent_phone: parent.phone, p_parent_email: parent.email, p_pay_method: payMethod
});

export const saveCharge = (bookingId, charge) => rest(
  `bookings?id=eq.${bookingId}&or=(tap_charge_id.is.null,tap_charge_id.eq.${charge.id})`,
  { method: "PATCH", body: JSON.stringify({ tap_charge_id: charge.id, tap_url: charge.transaction.url }) }
);

/* Record what Tap says about a charge. Returns the booking, or null when the charge is not ours. */
export async function applyCharge(charge, source, actor) {
  const b = await rpc("apply_tap_status", {
    p_charge_id: charge.id, p_booking_no: charge.reference?.order ?? null, p_tap_status: charge.status,
    p_amount: charge.amount, p_currency: charge.currency, p_source: source, p_actor: actor
  });
  return b?.id ? b : null;
}
export const findByCharge = async id => (await rest(`bookings?tap_charge_id=eq.${encodeURIComponent(id)}`))[0] ?? null;
export const findBooking = async id => (await rest(`bookings?id=eq.${id}`))[0] ?? null;

/* Admin */
export const isAdmin = async userId => (await rest(`admins?select=user_id&user_id=eq.${userId}`)).length === 1;

/* Newest first, each with its full payment history. `q` may only hold letters, digits, spaces and dashes. */
export function listBookings({ q, status, limit }) {
  const p = new URLSearchParams({
    select: "id,booking_no,created_at,service_id,period_id,shift_id,group_id,children,parent_name,parent_phone,pay_method,amount,"
      + "payment_status,tap_refund_status,needs_review,payment_events(id,created_at,old_status,new_status,source,actor)",
    order: "created_at.desc", "payment_events.order": "id.asc", limit: String(limit)
  });
  if (status) p.set("payment_status", "eq." + status);
  if (q) p.set("or", `(booking_no.ilike."*${q}*",parent_name.ilike."*${q}*",parent_phone.ilike."*${q}*")`);
  return rest("bookings?" + p);
}
export const startRefund = (id, actor) => rpc("start_refund", { p_id: id, p_actor: actor });

/* Record what Tap says about a refund. Returns the booking, or null when the refund is not ours. */
export async function applyRefund(refund, webhook = false) {
  const b = await rpc("apply_refund_status", {
    p_charge_id: refund.charge_id, p_refund_id: refund.id, p_tap_status: refund.status,
    p_amount: refund.amount, p_currency: refund.currency, p_webhook: webhook
  });
  return b?.id ? b : null;
}
