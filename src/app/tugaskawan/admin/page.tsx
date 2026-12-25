import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/tugaskawan/components/admin/AdminDashboard";
import { getAdminSession } from "@/tugaskawan/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dashboard Admin", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const admin = await getAdminSession();
  if (!admin) redirect("/tugaskawan/admin/login");
  return <AdminDashboard username={admin.username} />;
}
