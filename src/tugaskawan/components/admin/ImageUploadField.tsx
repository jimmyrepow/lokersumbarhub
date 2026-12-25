"use client";
import Image from "next/image";
import { useState } from "react";
import { readClientJson, safeFetch } from "@/tugaskawan/lib/http/client";

export function ImageUploadField({
  label,
  folder,
  value,
  onChange,
}: {
  label: string;
  folder: string;
  value: string | null;
  onChange: (url: string | null) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setError(null);
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder);
      const response = await safeFetch("/api/tugaskawan/admin/upload", { method: "POST", body: form });
      const data = await readClientJson<{ ok: boolean; url?: string; error?: string }>(response);
      if (!response || !response.ok || !data?.url) {
        setError(data?.error || "Gagal mengunggah gambar.");
        return;
      }
      onChange(data.url);
    } catch {
      setError("Gagal mengunggah gambar.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={uploading}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
            event.target.value = "";
          }}
          className="text-[13px] text-[#425168] file:mr-3 file:rounded-full file:border-0 file:bg-[#F27A35] file:px-4 file:py-2 file:text-[13px] file:font-bold file:text-[#142746]"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-[13px] font-semibold text-[#b33a2b] hover:underline"
          >
            Hapus gambar
          </button>
        )}
      </div>
      {uploading && <p className="mt-1 text-[12px] text-[#6a7687]">Mengunggah...</p>}
      {error && <p className="mt-1 text-[12px] text-[#b33a2b]">{error}</p>}
      {value && (
        <div className="mt-3 overflow-hidden rounded-xl border border-[#d9cebb] bg-[#fffaf0]">
          <Image
            src={value}
            alt={label}
            width={240}
            height={140}
            unoptimized
            className="h-28 w-auto max-w-full object-contain"
          />
        </div>
      )}
    </div>
  );
}
