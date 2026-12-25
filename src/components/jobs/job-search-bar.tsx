"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { History, MapPin, Search, Tag, X } from "lucide-react";
import { CATEGORIES, LOCATIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

type JobSearchBarProps = {
  initialQ?: string;
  initialLocation?: string;
  initialCategory?: string;
  compact?: boolean;
};

export function JobSearchBar({ initialQ = "", initialLocation = "", initialCategory = "", compact = false }: JobSearchBarProps) {
  const router = useRouter();
  const [q, setQ] = useState(initialQ);
  const [location, setLocation] = useState(initialLocation);
  const [category, setCategory] = useState(initialCategory);
  const [focused, setFocused] = useState<"q" | "location" | "category" | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("lsh_search_history") || "[]");
      if (Array.isArray(stored)) setHistory(stored.slice(0, 5));
    } catch {
      setHistory([]);
    }
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setFocused(null);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const suggestions = useMemo(() => {
    const terms = ["Administrasi", "Akuntansi", "Frontend Developer", "Customer Service", "Guru", "Resepsionis", "Teknisi", "Driver", "Perawat", "Magang"];
    if (!q.trim()) return [];
    return terms.filter((t) => t.toLowerCase().includes(q.toLowerCase())).slice(0, 5);
  }, [q]);

  function saveHistory(term: string) {
    if (!term.trim()) return;
    const next = [term.trim(), ...history.filter((h) => h !== term.trim())].slice(0, 5);
    setHistory(next);
    try {
      localStorage.setItem("lsh_search_history", JSON.stringify(next));
    } catch {
      setHistory([]);
    }
  }

  function submit(overrideQ?: string) {
    const keyword = overrideQ ?? q;
    setQ(keyword);
    saveHistory(keyword);
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("q", keyword.trim());
    if (location) params.set("location", location);
    if (category) params.set("category", category);
    setFocused(null);
    router.push(`/lowongan${params.toString() ? `?${params.toString()}` : ""}`);
  }

  return (
    <div ref={containerRef} className={cn("relative", compact ? "" : "rounded-2xl bg-white shadow-search ring-1 ring-line")}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className={cn(
          "grid gap-3 p-3 sm:p-4",
          compact ? "md:grid-cols-[1fr_200px_180px_auto]" : "lg:grid-cols-[1.4fr_1fr_1fr_auto]"
        )}
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => setFocused("q")}
            placeholder="Posisi, kata kunci, atau perusahaan"
            aria-label="Posisi atau kata kunci pekerjaan"
            className="input-base pl-10 pr-9"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              aria-label="Hapus kata kunci"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          {focused === "q" && (suggestions.length > 0 || history.length > 0) && (
            <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 rounded-xl border border-line bg-white p-2 shadow-lift animate-fade-in">
              {suggestions.length > 0 && (
                <>
                  <p className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-ink-muted">Saran pencarian</p>
                  {suggestions.map((s) => (
                    <button key={s} type="button" onClick={() => submit(s)} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-ink hover:bg-surface-soft">
                      <Search className="h-3.5 w-3.5 text-brand-primary" /> {s}
                    </button>
                  ))}
                </>
              )}
              {history.length > 0 && (
                <>
                  <p className="mt-1 flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    <History className="h-3 w-3" /> Riwayat
                  </p>
                  {history.map((h) => (
                    <button key={h} type="button" onClick={() => submit(h)} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-ink-secondary hover:bg-surface-soft">
                      <History className="h-3.5 w-3.5" /> {h}
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>

        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-muted" />
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            onFocus={() => setFocused("location")}
            aria-label="Kabupaten atau Kota"
            className="input-base appearance-none pl-10 pr-8"
          >
            <option value="">Semua Kabupaten/Kota</option>
            {LOCATIONS.map((l) => (
              <option key={l.id} value={l.slug}>{l.name}</option>
            ))}
          </select>
        </div>

        <div className="relative">
          <Tag className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-muted" />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            onFocus={() => setFocused("category")}
            aria-label="Kategori pekerjaan"
            className="input-base appearance-none pl-10 pr-8"
          >
            <option value="">Semua Kategori</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>

        <button type="submit" className="btn-orange whitespace-nowrap px-6">
          <Search className="h-4 w-4" /> Cari Pekerjaan
        </button>
      </form>
    </div>
  );
}


