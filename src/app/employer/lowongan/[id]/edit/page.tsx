export const dynamic = "force-dynamic";

import { notFound, redirect } from "next/navigation";
import { JobPostForm } from "@/components/dashboard/job-post-form";
import { requirePageUser } from "@/lib/auth";
import {getDb, preloadDb } from "@/lib/db";

export default async function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  await preloadDb();
  const { id } = await params;
  const user = await requirePageUser(["employer"]);
  const db = getDb();
  const job = db.jobs.find((j) => j.id === id);
  if (!job) notFound();
  const company = db.companies.find((c) => c.id === job.companyId);
  if (user.role !== "admin" && company?.ownerId !== user.id) redirect("/employer/lowongan");

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-heading text-lg font-bold text-brand-navy">Sunting Lowongan</h2>
        <p className="mt-1 text-sm text-ink-secondary">Perubahan pada lowongan aktif tetap tercatat sebagai pembaruan data.</p>
      </div>
      <JobPostForm categories={db.categories} initialJob={job} />
    </div>
  );
}
