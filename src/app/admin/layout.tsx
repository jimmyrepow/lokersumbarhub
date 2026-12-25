import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DashboardShell, type NavItem } from "@/components/dashboard/dashboard-shell";
import { getCurrentUser, homeForRole } from "@/lib/auth";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("Panel Administrator");

const nav: NavItem[] = [
  { href: "/admin", label: "Overview", icon: "dashboard" },
  { href: "/admin/pengguna", label: "Pengguna", icon: "users" },
  { href: "/admin/perusahaan", label: "Perusahaan & Verifikasi", icon: "building" },
  { href: "/admin/moderation", label: "Moderasi Lowongan", icon: "shield" },
  { href: "/admin/lowongan", label: "Semua Lowongan", icon: "briefcase" },
  { href: "/admin/laporan", label: "Laporan", icon: "flag" },
  { href: "/admin/artikel", label: "Artikel", icon: "file" },
  { href: "/admin/pengaturan", label: "Pengaturan Website", icon: "settings" },
  { href: "/admin/logs", label: "Audit Logs", icon: "scroll" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?redirect=/admin");
  if (user.role !== "admin") redirect(homeForRole(user.role));

  return (
    <DashboardShell
      title="Panel Administrator"
      subtitle="Kelola pengguna, verifikasi perusahaan, moderasi lowongan, dan laporan."
      nav={nav}
      userEmail={user.email}
    >
      {children}
    </DashboardShell>
  );
}
