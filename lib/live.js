/* Live payment status: the database announces every change on the booking's own topic (its unguessable id).
   The message is only a nudge. The page then asks our server, so a forged message can't confirm anything. */
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./supabase-public";

export function watchBooking(topic, onChange) {
  let client, stopped = false;
  import("@supabase/supabase-js").then(({ createClient }) => {
    if (stopped) return;
    client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
    client.channel(topic)
      .on("broadcast", { event: "payment_status" }, onChange)
      // The status may have changed while we were connecting.
      .subscribe(status => { if (status === "SUBSCRIBED") onChange(); });
  }).catch(() => { /* no live updates: "Check again" and refresh still work */ });
  return () => { stopped = true; client?.removeAllChannels(); };
}
