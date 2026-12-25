import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/tugaskawan/components/admin/AdminLoginForm";
import { getAdminSession } from "@/tugaskawan/lib/auth/session";
import { PageSection } from "@/tugaskawan/components/ui/PageSection";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Login Admin", robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect("/tugaskawan/admin");

  return (
    <PageSection tone="cream">
      <div className="mx-auto max-w-md py-8">
        <AdminLoginForm />
      </div>
    </PageSection>
  );
}
