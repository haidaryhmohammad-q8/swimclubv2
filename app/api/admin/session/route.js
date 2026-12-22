/* POST signs an admin in, DELETE signs them out. */
import { dbReady } from "@/lib/db";
import { signIn, signOut } from "@/lib/admin";

export async function POST(request) {
  if (!dbReady()) return Response.json({ error: "not_configured" }, { status: 503 });
  const input = await request.json().catch(() => null);
  const { email, password } = input ?? {};
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return Response.json({ error: "wrong" }, { status: 401 });
  }
  try {
    const result = await signIn(email.trim(), password);
    if (result === "ok") return Response.json({ ok: true });
    return Response.json({ error: result }, { status: result === "busy" ? 429 : 401 });
  } catch (e) {
    console.error("Admin login failed:", e.message);
    return Response.json({ error: "unavailable" }, { status: 502 });
  }
}

export async function DELETE() {
  await signOut();
  return Response.json({ ok: true });
}
