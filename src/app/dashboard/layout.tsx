import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DashboardShell, type NavItem } from "@/components/dashboard/dashboard-shell";
import { getCurrentUser } from "@/lib/auth";
import { privateMetadata } from "@/lib/seo";

export const metadata: Metadata = privateMetadata("Dashboard Pencari Kerja");

const nav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/dashboard/profil", label: "Profil Saya", icon: "user" },
  { href: "/dashboard/cv", label: "CV Saya", icon: "file" },
  { href: "/dashboard/cv-builder", label: "CV Builder", icon: "wand" },
  { href: "/dashboard/tersimpan", label: "Lowongan Tersimpan", icon: "bookmark" },
  { href: "/dashboard/lamaran", label: "Lamaran Saya", icon: "send" },
  { href: "/dashboard/notifikasi", label: "Notifikasi", icon: "bell" },
  { href: "/dashboard/pengaturan", label: "Pengaturan", icon: "settings" },
];

export default async function JobSeekerLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?redirect=/dashboard");
  if (user.role !== "job_seeker") redirect(user.role === "admin" ? "/admin" : "/employer");

  return (
    <DashboardShell
      title="Dashboard Pencari Kerja"
      subtitle="Kelola profil, CV, lowongan tersimpan, dan lamaran Anda."
      nav={nav}
      userEmail={user.email}
    >
      {children}
    </DashboardShell>
  );
}
