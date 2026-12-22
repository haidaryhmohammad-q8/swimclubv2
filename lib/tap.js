/* Tap Payments, server side only: imported by app/page.jsx and app/api/*, never by a client component.
   The secret key comes from TAP_SECRET_KEY (.env.local on this computer, Environment Variables on Vercel).
   What each Tap status means for a booking is decided in one place: apply_tap_status in the database. */
import { createHmac, timingSafeEqual } from "node:crypto";
import { dbReady } from "./db";

const API = "https://api.tap.company/v2";
const secret = () => process.env.TAP_SECRET_KEY?.trim() || "";

/* "test" with a Tap test key and the database, otherwise "demo" (simulated payment). Live keys are still refused. */
export function payMode() {
  if (secret().startsWith("sk_test_") && dbReady()) return "test";
  if (secret()) console.warn("Demo mode: payments need a Tap test key (sk_test_…) and SUPABASE_SECRET_KEY.");
  return "demo";
}

async function tap(path, init) {
  const res = await fetch(API + path, {
    ...init,
    headers: { Authorization: `Bearer ${secret()}`, Accept: "application/json", "Content-Type": "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(20000)
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`Tap ${res.status}: ${JSON.stringify(data?.errors ?? data)}`);
  return data;
}

export const createCharge = body => tap("/charges/", { method: "POST", body: JSON.stringify(body) });
export const retrieveCharge = id => tap("/charges/" + encodeURIComponent(id), { method: "GET" });
export const createRefund = body => tap("/refunds", { method: "POST", body: JSON.stringify(body) });

/* Charges and refunds. Tap signs every webhook with our secret key: https://developers.tap.company/docs/webhook */
export function signCharge(c) {
  const amount = Number(c.amount).toFixed(["KWD", "BHD", "OMR", "JOD"].includes(c.currency) ? 3 : 2);
  const text = `x_id${c.id}x_amount${amount}x_currency${c.currency}x_gateway_reference${c.reference?.gateway ?? ""}`
    + `x_payment_reference${c.reference?.payment ?? ""}x_status${c.status}x_created${c.transaction?.created ?? c.created ?? ""}`;
  return createHmac("sha256", secret()).update(text).digest("hex");
}
export function signedByTap(charge, hash) {
  const expected = Buffer.from(signCharge(charge)), given = Buffer.from(hash || "");
  return expected.length === given.length && timingSafeEqual(expected, given);
}
