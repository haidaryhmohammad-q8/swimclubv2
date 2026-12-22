import BookingFlow from "@/components/BookingFlow";
import { payMode } from "@/lib/tap";

/* Read the payment setting on each visit, not at build time. Only the mode reaches the browser, never the key. */
export const dynamic = "force-dynamic";

export default function Home() {
  return <BookingFlow payMode={payMode()} />;
}
