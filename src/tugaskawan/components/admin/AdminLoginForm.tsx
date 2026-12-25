"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FormStatusMessage } from "@/tugaskawan/components/consultation/FormStatusMessage";
import { readClientJson } from "@/tugaskawan/lib/http/client";
import type { FormStatus } from "@/tugaskawan/types/consultation";

export function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<FormStatus | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus(null);
    setLoading(true);
    try {
      const response = await fetch("/api/tugaskawan/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await readClientJson<{ ok: boolean; error?: string }>(response);
      if (!response.ok || !data?.ok) {
        setStatus({ type: "err", msg: data?.error || "Gagal login." });
        return;
      }
      router.push("/tugaskawan/admin");
      router.refresh();
    } catch {
      setStatus({ type: "err", msg: "Tidak dapat terhubung. Coba lagi." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="card jf-enter p-6 sm:p-8">
      <div className="mb-6">
        <p className="font-display text-xl font-bold text-brand-navy">Login Admin</p>
        <p className="mt-1 text-[13px] text-[#6a7687]">Kelola lead, testimoni, review, dan portfolio.</p>
      </div>
      <div className="space-y-4">
        <div>
          <label className="label" htmlFor="admin-username">Username</label>
          <input
            id="admin-username"
            className="input"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            className="input"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>
      </div>
      {status && <FormStatusMessage status={status} />}
      <button
        type="submit"
        disabled={loading}
        className="btn-primary mt-6 w-full justify-center disabled:opacity-60"
      >
        {loading ? "Memproses..." : "Masuk"} <span aria-hidden>→</span>
      </button>
    </form>
  );
}
