/* POST /api/checkout — saves the booking, creates a Tap charge and returns the address of Tap's payment page.
   A double tap sends the same attemptKey, so it gets the same booking and the same charge.
   The price comes from the services table; the browser's total is only compared, never charged. */
import { createCharge, payMode } from "@/lib/tap";
import { findBooking, getPrices, saveCharge, startBooking } from "@/lib/db";
import { emptyBooking, findGroup, findPeriod, findShift, maxChildren, priceOf, seatsFor, validEmail, validName, validPhone } from "@/lib/booking";

/* "tap" opens Tap's page with every method the account has. Apple Pay shows up there too, once Tap has enabled it for the account. */
const SOURCES = { tap: "src_all", knet: "src_kw.knet", card: "src_card", apple: "src_all" };

const text = v => (typeof v === "string" ? v.trim().slice(0, 100) : "");
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

async function waitForCharge(bookingId) {
  for (let i = 0; i < 10; i++) {
    const b = await findBooking(bookingId);
    if (b?.tap_url) return b;
    await new Promise(r => setTimeout(r, 500));
  }
  return null;
}

export async function POST(request) {
  if (payMode() !== "test") return Response.json({ error: "not_configured" }, { status: 503 });

  const input = await request.json().catch(() => null);
  const children = (Array.isArray(input?.children) ? input.children : []).map(c => ({ name: text(c?.name), age: Number(c?.age) }));
  const b = {
    ...emptyBooking(),
    seasonId: text(input?.seasonId), periodId: text(input?.periodId),
    shiftId: text(input?.shiftId), groupId: text(input?.groupId), count: children.length, children
  };
  const parent = { name: text(input?.parent?.name), phone: text(input?.parent?.phone), email: text(input?.parent?.email) };
  const source = Object.hasOwn(SOURCES, input?.payMethod) ? SOURCES[input.payMethod] : null;

  const valid = UUID.test(input?.attemptKey) && source && findPeriod(b) && findShift(b) && findGroup(b) && seatsFor(b, b.groupId) > 0
    && b.count >= 1 && b.count <= maxChildren(b)
    && children.every(c => validName(c.name) && Number.isInteger(c.age) && c.age >= 3 && c.age <= 12)
    && validName(parent.name) && validPhone(parent.phone) && validEmail(parent.email);
  if (!valid) return Response.json({ error: "invalid_booking" }, { status: 400 });

  let booking;
  try {
    if (priceOf(b, await getPrices()).total !== input.total) return Response.json({ error: "price_changed" }, { status: 409 });

    booking = await startBooking(input.attemptKey, b, parent, input.payMethod);
    if (booking.payment_status !== "pending") return Response.json({ error: "attempt_finished" }, { status: 409 });
    if (booking.tap_url) return Response.json({ id: booking.tap_charge_id, url: booking.tap_url });

    const [firstName, ...rest] = booking.parent_name.split(/\s+/);
    const webhook = new URL("/api/webhook", request.url);
    const charge = await createCharge({
      amount: Number(booking.amount),
      currency: booking.currency,
      threeDSecure: true,
      description: `Little Dolphins booking ${booking.booking_no}`,
      // idempotent: if two requests get this far together, Tap still makes one charge.
      reference: { transaction: booking.booking_no, order: booking.booking_no, idempotent: booking.id },
      customer: {
        first_name: firstName,
        ...(rest.length ? { last_name: rest.join(" ") } : {}),
        email: booking.parent_email,
        phone: { country_code: 965, number: Number(booking.parent_phone) }
      },
      source: { id: source },
      // Tap cannot reach a local computer, so there the result is read when the parent comes back, or by the cron job.
      ...(webhook.protocol === "https:" ? { post: { url: webhook.href } } : {}),
      redirect: { url: new URL("/", request.url).href }
    });
    if (!charge?.transaction?.url) throw new Error(`Tap returned no payment page (status ${charge?.status})`);
    await saveCharge(booking.id, charge);
    return Response.json({ id: charge.id, url: charge.transaction.url });
  } catch (e) {
    // Two taps at the same moment: Tap refuses the second (code 1202), so hand over the first one's page.
    if (booking && e.message.includes('"1202"')) {
      const first = await waitForCharge(booking.id).catch(() => null);
      if (first) return Response.json({ id: first.tap_charge_id, url: first.tap_url });
    }
    console.error("Checkout failed:", e.message);
    return Response.json({ error: "payment_unavailable" }, { status: 502 });
  }
}
