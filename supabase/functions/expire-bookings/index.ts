/* Runs every 5 minutes (pg_cron).
   1. Unpaid bookings past their time become expired, but only after asking Tap: a payment whose webhook
      never arrived is recorded as paid instead.
   2. Refunds that Tap is still working on are checked again.
   Only the cron job can call it: the x-cron-secret header is checked against the database vault. */
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

async function tap(path: string) {
  const key = Deno.env.get("TAP_SECRET_KEY")?.trim();
  if (!key) throw new Error("TAP_SECRET_KEY is not set for Edge Functions");
  const res = await fetch("https://api.tap.company/v2/" + path, {
    headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error("Tap answered " + res.status);
  return res.json();
}

async function rpc(name: string, args: Record<string, unknown>) {
  const { data, error } = await db.rpc(name, args);
  if (error) throw new Error(error.message);
  return data;
}

Deno.serve(async req => {
  const { data: allowed } = await db.rpc("check_cron_secret", { p_secret: req.headers.get("x-cron-secret") ?? "" });
  if (allowed !== true) return Response.json({ error: "unauthorized" }, { status: 401 });

  const [due, refunds] = await Promise.all([
    db.from("bookings").select("id, booking_no, tap_charge_id")
      .eq("payment_status", "pending").is("needs_review", null).lt("expires_at", new Date().toISOString())
      .order("expires_at").limit(50),
    db.from("bookings").select("booking_no, tap_refund_id")
      .eq("payment_status", "paid").is("needs_review", null).not("tap_refund_id", "is", null)
      .not("tap_refund_status", "in", "(FAILED,REJECTED)")
      .order("updated_at").limit(20)
  ]);
  const failed = due.error ?? refunds.error;
  if (failed) return Response.json({ error: failed.message }, { status: 500 });

  // Anything that fails below is left as it is on purpose: the next run tries again.
  const result = { due: due.data!.length, expired: 0, settled: 0, refundsChecked: refunds.data!.length, refunded: 0, skipped: 0 };
  for (const b of due.data!) {
    try {
      if (b.tap_charge_id) {
        const c = await tap("charges/" + b.tap_charge_id);
        const booking = await rpc("apply_tap_status", {
          p_charge_id: c.id, p_booking_no: b.booking_no, p_tap_status: c.status, p_amount: c.amount, p_currency: c.currency,
          p_source: "cron", p_actor: "expire-bookings"
        });
        if (booking.payment_status !== "pending") { result.settled++; continue; }
      }
      if (await rpc("expire_booking", { p_id: b.id })) result.expired++;
    } catch (e) {
      result.skipped++;
      console.error(b.booking_no, (e as Error).message);
    }
  }
  for (const b of refunds.data!) {
    try {
      const r = await tap("refunds/" + b.tap_refund_id);
      const booking = await rpc("apply_refund_status", {
        p_charge_id: r.charge_id, p_refund_id: r.id, p_tap_status: r.status, p_amount: r.amount, p_currency: r.currency
      });
      if (booking.payment_status === "refunded") result.refunded++;
    } catch (e) {
      result.skipped++;
      console.error("refund", b.booking_no, (e as Error).message);
    }
  }
  return Response.json(result);
});
