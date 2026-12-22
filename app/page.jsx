import BookingFlow from "@/components/BookingFlow";
import { payMode } from "@/lib/tap";
import { getPrices } from "@/lib/db";
import { DEMO_PRICES } from "@/lib/booking";

/* Read the payment setting and prices on each visit, not at build time. Only the mode reaches the browser, never a key. */
export const dynamic = "force-dynamic";

export default async function Home() {
  const mode = payMode();
  return <BookingFlow payMode={mode} prices={mode === "test" ? await getPrices() : DEMO_PRICES} />;
}
