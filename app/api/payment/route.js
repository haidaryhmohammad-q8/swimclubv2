/* GET /api/payment?tap_id=chg_… — the real state of a payment, for the page the parent sees.
   Coming back from Tap's page proves nothing by itself, so this asks Tap, records the answer, and reports the booking. */
import { payMode, retrieveCharge } from "@/lib/tap";
import { applyCharge, findByCharge } from "@/lib/db";

export async function GET(request) {
  if (payMode() !== "test") return Response.json({ error: "not_configured" }, { status: 503 });

  const id = new URL(request.url).searchParams.get("tap_id") || "";
  if (!/^chg_\w{1,80}$/.test(id)) return Response.json({ error: "invalid_id" }, { status: 400 });

  try {
    let b;
    try {
      b = await applyCharge(await retrieveCharge(id), "return", "customer");
    } catch (e) {
      // Tap is slow or down: the webhook may already have told us.
      console.error("Tap check failed:", e.message);
      b = await findByCharge(id);
    }
    if (!b) return Response.json({ error: "not_found" }, { status: 404 });
    // No names or contact details: anyone with the link could read them.
    return Response.json({
      result: b.payment_status, bookingId: b.booking_no, topic: "booking:" + b.id,
      booking: { seasonId: b.service_id, periodId: b.period_id, shiftId: b.shift_id, groupId: b.group_id, count: b.children.length },
      total: Number(b.amount), rate: b.discount_rate
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("Payment check failed:", e.message);
    return Response.json({ error: "check_failed" }, { status: 502 });
  }
}
