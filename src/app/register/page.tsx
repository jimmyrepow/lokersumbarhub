import { Suspense } from "react";
import { listPublicRoles } from "@/lib/loker-accounts";
import RegisterFlow from "./register-flow";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  let initialRoles: Awaited<ReturnType<typeof listPublicRoles>> = [];
  try {
    initialRoles = await listPublicRoles();
  } catch {
    initialRoles = [];
  }
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-soft" />}>
      <RegisterFlow initialRoles={initialRoles} />
    </Suspense>
  );
}
