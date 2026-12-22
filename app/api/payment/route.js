/* GET /api/payment?tap_id=chg_… — asks Tap whether a charge was really paid.
   Coming back from Tap's page proves nothing by itself, so the confirmation always waits for this answer. */
import { payMode, paymentResult, retrieveCharge } from "@/lib/tap";
import { priceOf } from "@/lib/booking";

export async function GET(request) {
  if (payMode() !== "test") return Response.json({ error: "not_configured" }, { status: 503 });

  const id = new URL(request.url).searchParams.get("tap_id") || "";
  if (!/^chg_\w{1,80}$/.test(id)) return Response.json({ error: "invalid_id" }, { status: 400 });

  try {
    const charge = await retrieveCharge(id);
    const m = charge.metadata || {};
    const booking = { seasonId: m.seasonId, periodId: m.periodId, shiftId: m.shiftId, groupId: m.groupId, count: Number(m.count) };
    let result = paymentResult(charge.status);
    const { total, rate } = priceOf(booking);
    if (result === "paid" && (charge.currency !== "KWD" || Number(charge.amount) !== total)) {
      console.error(`Charge ${id}: paid ${charge.amount} ${charge.currency}, expected ${total} KWD`);
      result = "pending";
    }
    return Response.json({ result, bookingId: m.bookingId, booking, total, rate }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("Payment check failed:", e.message);
    return Response.json({ error: "check_failed" }, { status: 502 });
  }
}
