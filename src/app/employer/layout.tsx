import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DashboardShell, type NavItem } from "@/components/dashboard/dashboard-shell";
import { getCurrentUser } from "@/lib/auth";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("Dashboard Perusahaan");

const nav: NavItem[] = [
  { href: "/employer", label: "Overview", icon: "dashboard" },
  { href: "/employer/profil", label: "Profil Perusahaan", icon: "building" },
  { href: "/employer/buat-lowongan", label: "Buat Lowongan", icon: "plus" },
  { href: "/employer/lowongan", label: "Lowongan Saya", icon: "briefcase" },
  { href: "/employer/kandidat", label: "Kandidat & Lamaran", icon: "users" },
  { href: "/employer/notifikasi", label: "Notifikasi", icon: "bell" },
  { href: "/employer/pengaturan", label: "Pengaturan", icon: "settings" },
];

export default async function EmployerLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?redirect=/employer");
  if (user.role !== "employer") redirect(user.role === "admin" ? "/admin" : "/dashboard");

  return (
    <DashboardShell
      title="Dashboard Perusahaan"
      subtitle="Kelola profil perusahaan, lowongan, dan kandidat dalam satu tempat."
      nav={nav}
      userEmail={user.email}
    >
      {children}
    </DashboardShell>
  );
}
