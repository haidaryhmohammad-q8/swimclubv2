/* GET /api/admin/bookings?q=…&status=… — bookings with their payment history, for a signed-in admin only. */
import { dbReady, listBookings } from "@/lib/db";
import { currentAdmin } from "@/lib/admin";

const STATUSES = ["pending", "paid", "failed", "expired", "refunded"];
const LIMIT = 100;

export async function GET(request) {
  if (!dbReady()) return Response.json({ error: "not_configured" }, { status: 503 });
  try {
    const admin = await currentAdmin();
    if (!admin) return Response.json({ error: "signed_out" }, { status: 401 });
    const params = new URL(request.url).searchParams;
    const q = (params.get("q") || "").replace(/[^\p{L}\p{M}\p{N} -]/gu, "").trim().slice(0, 60);
    const status = STATUSES.includes(params.get("status")) ? params.get("status") : null;
    const rows = await listBookings({ q, status, limit: LIMIT + 1 });
    return Response.json(
      { email: admin.email, bookings: rows.slice(0, LIMIT), more: rows.length > LIMIT },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    console.error("Admin list failed:", e.message);
    return Response.json({ error: "unavailable" }, { status: 502 });
  }
}
