/* POST /api/webhook — Tap reports the result of a payment or a refund here, even if the parent closed the page.
   Safe to receive twice: the database applies each result once and only counts the repeats. */
import { payMode, signedByTap } from "@/lib/tap";
import { applyCharge, applyRefund } from "@/lib/db";

export async function POST(request) {
  if (payMode() !== "test") return Response.json({ error: "not_configured" }, { status: 503 });

  const charge = await request.json().catch(() => null);
  if (!charge?.id || !signedByTap(charge, request.headers.get("hashstring"))) {
    return Response.json({ error: "invalid_signature" }, { status: 401 });
  }
  try {
    const booking = charge.object === "refund" ? await applyRefund(charge, true) : await applyCharge(charge, "webhook", "tap");
    if (!booking) console.warn(`Webhook for a charge that is not ours: ${charge.id}`);
    return Response.json({ received: true });
  } catch (e) {
    console.error("Webhook failed:", e.message);
    return Response.json({ error: "try_again" }, { status: 500 });
  }
}
