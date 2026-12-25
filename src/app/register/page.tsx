import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";

export default function RegisterPage() {
  return (
    <AuthShell title="Pendaftaran Ditutup" subtitle="Saat ini hanya akun admin yang tersedia di LokerSumbarHub.">
      <div className="rounded-xl border border-brand-light bg-brand-pale p-4 text-sm text-brand-navy">
        <p className="font-bold">Hanya akun admin yang aktif</p>
        <p className="mt-1 text-ink-secondary">
          Pendaftaran akun pencari kerja dan perusahaan sedang ditutup. Silakan masuk menggunakan akun admin yang telah disediakan.
        </p>
      </div>
      <Link href="/login" className="btn-primary mt-6 w-full justify-center">Ke Halaman Masuk</Link>
    </AuthShell>
  );
}
