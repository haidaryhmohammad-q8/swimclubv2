import AdminPanel from "@/components/AdminPanel";

export const metadata = { title: "Little Dolphins — Admin", robots: { index: false, follow: false } };

/* Holds no data itself: everything comes from /api/admin, which checks who is asking. */
export default function AdminPage() {
  return <AdminPanel />;
}
