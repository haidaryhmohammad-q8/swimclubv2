/* Tap Payments, server side only: imported by app/page.jsx and app/api/*, never by a client component.
   The secret key comes from TAP_SECRET_KEY (.env.local on this computer, Environment Variables on Vercel). */
const API = "https://api.tap.company/v2/charges";

/* "test" with a Tap test key, otherwise "demo" (simulated payment).
   Live keys are ignored on purpose: with no database, a real payment would leave no booking record. */
export function payMode() {
  const key = process.env.TAP_SECRET_KEY?.trim() || "";
  if (key.startsWith("sk_test_")) return "test";
  if (key) console.warn("TAP_SECRET_KEY is not a test secret key (sk_test_…): staying in demo mode.");
  return "demo";
}

async function tap(path, init) {
  const res = await fetch(API + path, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.TAP_SECRET_KEY.trim()}`,
      Accept: "application/json",
      "Content-Type": "application/json"
    },
    cache: "no-store",
    signal: AbortSignal.timeout(20000)
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`Tap ${res.status}: ${JSON.stringify(data?.errors ?? data)}`);
  return data;
}

export const createCharge = body => tap("/", { method: "POST", body: JSON.stringify(body) });
export const retrieveCharge = id => tap("/" + encodeURIComponent(id), { method: "GET" });

const FAILED = ["ABANDONED", "CANCELLED", "FAILED", "DECLINED", "RESTRICTED", "VOID", "TIMEDOUT", "NOT CAPTURED", "NOT_CAPTURED"];

/* Only CAPTURED means the money was taken. Anything unrecognised is "pending", so nobody is told to pay twice. */
export function paymentResult(status) {
  if (status === "CAPTURED") return "paid";
  return FAILED.includes(status) ? "failed" : "pending";
}
