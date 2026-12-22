/* POST /api/checkout — creates a Tap charge and returns the address of Tap's payment page.
   The browser sends what was chosen, never a price: the amount is worked out here. */
import { createCharge, payMode } from "@/lib/tap";
import { emptyBooking, findGroup, findPeriod, findShift, maxChildren, priceOf, seatsFor, validEmail, validName, validPhone } from "@/lib/booking";

/* "tap" opens Tap's page with every method the account has. Apple Pay shows up there too, once Tap has enabled it for the account. */
const SOURCES = { tap: "src_all", knet: "src_kw.knet", card: "src_card", apple: "src_all" };

const text = v => (typeof v === "string" ? v.trim().slice(0, 100) : "");

export async function POST(request) {
  if (payMode() !== "test") return Response.json({ error: "not_configured" }, { status: 503 });

  const input = await request.json().catch(() => null);
  const b = {
    ...emptyBooking(),
    seasonId: text(input?.seasonId), periodId: text(input?.periodId),
    shiftId: text(input?.shiftId), groupId: text(input?.groupId), count: input?.count
  };
  const parent = { name: text(input?.parent?.name), phone: text(input?.parent?.phone), email: text(input?.parent?.email) };
  const source = Object.hasOwn(SOURCES, input?.payMethod) ? SOURCES[input.payMethod] : null;

  const valid = source && findPeriod(b) && findShift(b) && findGroup(b) && seatsFor(b, b.groupId) > 0
    && Number.isInteger(b.count) && b.count >= 1 && b.count <= maxChildren(b)
    && validName(parent.name) && validPhone(parent.phone) && validEmail(parent.email);
  if (!valid) return Response.json({ error: "invalid_booking" }, { status: 400 });

  const bookingId = "LD-" + crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  const [firstName, ...rest] = parent.name.split(/\s+/);
  try {
    const charge = await createCharge({
      amount: priceOf(b).total,
      currency: "KWD",
      threeDSecure: true,
      description: `Little Dolphins booking ${bookingId}`,
      reference: { transaction: bookingId, order: bookingId },
      // Enough to rebuild the confirmation. Children's names stay in the parent's browser.
      metadata: { bookingId, seasonId: b.seasonId, periodId: b.periodId, shiftId: b.shiftId, groupId: b.groupId, count: String(b.count) },
      customer: {
        first_name: firstName,
        ...(rest.length ? { last_name: rest.join(" ") } : {}),
        email: parent.email,
        phone: { country_code: 965, number: Number(parent.phone) }
      },
      source: { id: source },
      redirect: { url: new URL("/", request.url).href }
    });
    if (!charge?.transaction?.url) throw new Error(`Tap returned no payment page (status ${charge?.status})`);
    return Response.json({ id: charge.id, url: charge.transaction.url });
  } catch (e) {
    console.error("Checkout failed:", e.message);
    return Response.json({ error: "payment_unavailable" }, { status: 502 });
  }
}
