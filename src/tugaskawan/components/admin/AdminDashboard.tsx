"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BotPanel } from "@/tugaskawan/components/admin/BotPanel";
import { LeadsPanel } from "@/tugaskawan/components/admin/LeadsPanel";
import { PortfolioPanel } from "@/tugaskawan/components/admin/PortfolioPanel";
import { ReviewsPanel } from "@/tugaskawan/components/admin/ReviewsPanel";
import { TestimonialsPanel } from "@/tugaskawan/components/admin/TestimonialsPanel";
import { FormStatusMessage } from "@/tugaskawan/components/consultation/FormStatusMessage";
import { readClientJson } from "@/tugaskawan/lib/http/client";
import type { FormStatus } from "@/tugaskawan/types/consultation";
import type { AdminBotSettings, AdminLead, AdminPortfolioItem, AdminReviewRequest, AdminTestimonial } from "@/tugaskawan/types/admin";

type Tab = "ringkasan" | "lead" | "testimoni" | "review" | "portfolio" | "bot";

const tabs: { key: Tab; label: string }[] = [
  { key: "ringkasan", label: "Ringkasan" },
  { key: "lead", label: "Lead" },
  { key: "testimoni", label: "Testimoni" },
  { key: "review", label: "Review" },
  { key: "portfolio", label: "Portfolio" },
  { key: "bot", label: "Bot Telegram" },
];

export function AdminDashboard({ username }: { username: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("ringkasan");
  const [leads, setLeads] = useState<AdminLead[]>([]);
  const [testimonials, setTestimonials] = useState<AdminTestimonial[]>([]);
  const [reviews, setReviews] = useState<AdminReviewRequest[]>([]);
  const [items, setItems] = useState<AdminPortfolioItem[]>([]);
  const [botSettings, setBotSettings] = useState<AdminBotSettings | null>(null);
  const [status, setStatus] = useState<FormStatus | null>(null);

  const onMessage = useCallback((msg: string, type: "ok" | "err") => {
    setStatus({ msg, type });
  }, []);

  const refresh = useCallback(async () => {
    const endpoints = [
      ["/api/tugaskawan/admin/leads", "leads"],
      ["/api/tugaskawan/admin/testimonials", "testimonials"],
      ["/api/tugaskawan/admin/reviews", "reviews"],
      ["/api/tugaskawan/admin/portfolio", "items"],
      ["/api/tugaskawan/admin/bot", "botSettings"],
    ] as const;

    let responses: Response[];
    let payloads: ({ ok?: boolean } | null)[];
    try {
      responses = await Promise.all(endpoints.map(([url]) => fetch(url, { cache: "no-store" })));
      if (responses.some((response) => response.status === 401)) {
        router.push("/tugaskawan/admin/login");
        return;
      }
      payloads = await Promise.all(responses.map((response) => readClientJson<{ ok?: boolean }>(response)));
      if (!responses.every((response, index) => response.ok && payloads[index]?.ok)) {
        onMessage("Gagal memuat data. Coba muat ulang.", "err");
        return;
      }
    } catch {
      onMessage("Tidak dapat terhubung ke server. Coba muat ulang.", "err");
      return;
    }
    setLeads((payloads[0] as { leads: AdminLead[] }).leads);
    setTestimonials((payloads[1] as { testimonials: AdminTestimonial[] }).testimonials);
    setReviews((payloads[2] as { reviews: AdminReviewRequest[] }).reviews);
    setItems((payloads[3] as { items: AdminPortfolioItem[] }).items);
    const botPayload = payloads[4] as AdminBotSettings;
    setBotSettings({
      promo: botPayload.promo,
      broadcasts: botPayload.broadcasts,
      subscribers: botPayload.subscribers,
      subscriberCount: botPayload.subscriberCount,
      topicCount: botPayload.topicCount,
      groupCount: botPayload.groupCount ?? 0,
      admins: botPayload.admins,
      effectiveAdmins: botPayload.effectiveAdmins,
      status: botPayload.status,
    });
  }, [onMessage, router]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function logout() {
    await fetch("/api/tugaskawan/admin/logout", { method: "POST" });
    router.push("/tugaskawan/admin/login");
    router.refresh();
  }

  return (
    <div className="container-shell py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="section-label">Admin TugasKawan</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-brand-navy">Dashboard</h1>
          <p className="mt-1 text-[13px] text-[#6a7687]">Masuk sebagai {username}</p>
        </div>
        <button type="button" onClick={() => void logout()} className="btn-outline !px-5 !py-2.5">
          Keluar
        </button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`rounded-full px-5 py-2 text-[13px] font-bold transition ${
              tab === item.key
                ? "bg-[#F27A35] text-[#142746]"
                : "border border-[#d9cebb] bg-white/70 text-brand-navy hover:bg-[#fffaf0]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {status && <FormStatusMessage status={status} />}

      <div key={tab} className="jf-enter mt-5">
        {tab === "ringkasan" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Lead masuk", value: leads.length, note: `${leads.filter((l) => l.status === "NEW").length} belum diproses` },
              { label: "Testimoni", value: testimonials.length, note: `${testimonials.filter((t) => t.published).length} tayang` },
              { label: "Permintaan review", value: reviews.length, note: `${reviews.filter((r) => r.status === "PENDING" || r.status === "SENT").length} aktif` },
              { label: "Portfolio", value: items.length, note: `${items.filter((i) => i.active).length} tayang` },
              { label: "Subscriber bot", value: botSettings?.subscriberCount ?? 0, note: `${botSettings?.topicCount ?? 0} topik grup · ${botSettings?.status.tokenConfigured ? "Bot terhubung" : "Token belum diisi"}` },
            ].map((card) => (
              <div key={card.label} className="card card-hover p-6">
                <p className="text-[13px] font-semibold text-[#6a7687]">{card.label}</p>
                <p className="mt-2 font-display text-4xl font-bold text-brand-navy">{card.value}</p>
                <p className="mt-1 text-[12px] text-[#8a6a2a]">{card.note}</p>
              </div>
            ))}
          </div>
        )}
        {tab === "lead" && <LeadsPanel leads={leads} onRefresh={refresh} onMessage={onMessage} />}
        {tab === "testimoni" && <TestimonialsPanel testimonials={testimonials} onRefresh={refresh} onMessage={onMessage} />}
        {tab === "review" && <ReviewsPanel reviews={reviews} onRefresh={refresh} onMessage={onMessage} />}
        {tab === "portfolio" && <PortfolioPanel items={items} onRefresh={refresh} onMessage={onMessage} />}
        {tab === "bot" &&
          (botSettings ? (
            <BotPanel settings={botSettings} onRefresh={refresh} onMessage={onMessage} />
          ) : (
            <p className="card p-6 text-[14px] text-[#6a7687]">Memuat pengaturan bot...</p>
          ))}
      </div>
    </div>
  );
}
