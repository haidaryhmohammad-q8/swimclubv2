/* Runs every 5 minutes (pg_cron). Unpaid bookings past their time become expired, but only after
   asking Tap: a payment whose webhook never arrived is recorded as paid instead.
   Only the cron job can call it: the x-cron-secret header is checked against the database vault. */
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

Deno.serve(async req => {
  const { data: allowed } = await db.rpc("check_cron_secret", { p_secret: req.headers.get("x-cron-secret") ?? "" });
  if (allowed !== true) return Response.json({ error: "unauthorized" }, { status: 401 });

  const { data: due, error } = await db.from("bookings")
    .select("id, booking_no, tap_charge_id")
    .eq("payment_status", "pending").is("needs_review", null).lt("expires_at", new Date().toISOString())
    .order("expires_at").limit(50);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  const key = Deno.env.get("TAP_SECRET_KEY")?.trim();
  const result = { due: due.length, expired: 0, settled: 0, skipped: 0 };
  for (const b of due) {
    try {
      if (b.tap_charge_id) {
        if (!key) throw new Error("TAP_SECRET_KEY is not set for Edge Functions");
        const res = await fetch("https://api.tap.company/v2/charges/" + b.tap_charge_id, {
          headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(8000)
        });
        if (!res.ok) throw new Error("Tap answered " + res.status);
        const c = await res.json();
        const applied = await db.rpc("apply_tap_status", {
          p_charge_id: c.id, p_booking_no: b.booking_no, p_tap_status: c.status, p_amount: c.amount, p_currency: c.currency,
          p_source: "cron", p_actor: "expire-bookings"
        });
        if (applied.error) throw new Error(applied.error.message);
        if (applied.data.payment_status !== "pending") { result.settled++; continue; }
      }
      const expired = await db.rpc("expire_booking", { p_id: b.id });
      if (expired.error) throw new Error(expired.error.message);
      if (expired.data) result.expired++;
    } catch (e) {
      // Left pending on purpose: the next run tries again.
      result.skipped++;
      console.error(b.booking_no, (e as Error).message);
    }
  }
  return Response.json(result);
});
