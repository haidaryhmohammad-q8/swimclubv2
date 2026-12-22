/* POST /api/admin/refund { id } — returns the full amount of a paid booking through Tap.
   The amount comes from the booking, never from the browser. Pressing twice makes one refund:
   the database keeps one attempt open, and Tap gets the same idempotent key for it. */
import { createRefund, payMode } from "@/lib/tap";
import { applyRefund, startRefund } from "@/lib/db";
import { currentAdmin } from "@/lib/admin";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function POST(request) {
  if (payMode() !== "test") return Response.json({ error: "not_configured" }, { status: 503 });
  try {
    const admin = await currentAdmin();
    if (!admin) return Response.json({ error: "signed_out" }, { status: 401 });

    const input = await request.json().catch(() => null);
    if (!UUID.test(input?.id)) return Response.json({ error: "invalid_id" }, { status: 400 });

    const b = await startRefund(input.id, admin.email);
    // Tap already has this one: its webhook or the cron job brings the result.
    if (b.tap_refund_id) return Response.json({ status: b.payment_status, refund: b.tap_refund_status });

    const webhook = new URL("/api/webhook", request.url);
    const refund = await createRefund({
      charge_id: b.tap_charge_id,
      amount: Number(b.amount),
      currency: b.currency,
      description: `Refund for booking ${b.booking_no}`,
      reason: "requested_by_customer",
      reference: { merchant: b.booking_no, idempotent: `refund-${b.id}-${b.refund_attempt}` },
      ...(webhook.protocol === "https:" ? { post: { url: webhook.href } } : {})
    });
    const after = await applyRefund(refund);
    return Response.json({ status: after.payment_status, refund: after.tap_refund_status });
  } catch (e) {
    if (e.message.includes("not_refundable") || e.message.includes("booking_not_found")) {
      return Response.json({ error: "not_refundable" }, { status: 409 });
    }
    console.error("Refund failed:", e.message);
    return Response.json({ error: "refund_failed" }, { status: 502 });
  }
}
