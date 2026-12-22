/* Who may use /admin, server side only. Supabase checks the email and password; the admins table decides who gets in.
   The session is an httpOnly cookie that page scripts can't read, sent only from our own site, for one hour. */
import { cookies } from "next/headers";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./supabase-public";
import { isAdmin } from "./db";

const COOKIE = "ld_admin";
const options = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/api/admin" };

const auth = (path, token, init) => fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
  ...init,
  headers: { apikey: SUPABASE_PUBLISHABLE_KEY, "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  cache: "no-store",
  signal: AbortSignal.timeout(10000)
});

/* Returns "ok", "wrong" (email, password or not an admin: we don't say which) or "busy" (too many tries). */
export async function signIn(email, password) {
  const res = await auth("token?grant_type=password", null, { method: "POST", body: JSON.stringify({ email, password }) });
  if (res.status === 429) return "busy";
  if (res.status >= 500) throw new Error("Login service " + res.status);
  if (!res.ok) return "wrong";
  const { access_token, expires_in, user } = await res.json();
  if (!(await isAdmin(user.id))) return "wrong";
  (await cookies()).set(COOKIE, access_token, { ...options, maxAge: expires_in });
  return "ok";
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  jar.set(COOKIE, "", { ...options, maxAge: 0 });
  if (token) await auth("logout", token, { method: "POST" }).catch(() => { /* the cookie is gone either way */ });
}

/* The signed-in admin, or null. Asked again on every request, so removing someone from admins works at once. */
export async function currentAdmin() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const res = await auth("user", token);
  if (res.status >= 500) throw new Error("Login service " + res.status);
  if (!res.ok) return null;
  const user = await res.json();
  return (await isAdmin(user.id)) ? { id: user.id, email: user.email } : null;
}
