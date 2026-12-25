"use client";
import { getWhatsappLink } from "@/tugaskawan/config/links";
import { site, type SiteConfig } from "@/tugaskawan/config/site";
import { FormField } from "@/tugaskawan/components/consultation/FormField";
import { FormStatusMessage } from "@/tugaskawan/components/consultation/FormStatusMessage";
import { useConsultationForm } from "@/tugaskawan/hooks/useConsultationForm";
import { buildWhatsappConsultationMessage } from "@/tugaskawan/lib/format/contact";

export function ContactForm({ profile = site }: { profile?: SiteConfig }) {
  const { form, loading, status, setField, submit } = useConsultationForm();
  const waHref = getWhatsappLink(buildWhatsappConsultationMessage(form, profile.name), profile);
  const instagramUrl = `https://www.instagram.com/${profile.instagram}/`;

  return (
    <form onSubmit={submit} className="card p-6 sm:p-7">
      <div className="mb-5 flex items-center justify-between gap-3 border-b border-[#efe6d4] pb-4">
        <div>
          <p className="font-display text-lg font-bold text-brand-navy">Form Konsultasi</p>
          <p className="text-[13px] text-[#6a7687]">Respon cepat via WA/Instagram.</p>
        </div>
        <span className="rounded-full bg-[#eaf7ec] px-3 py-1 text-[11px] font-semibold text-[#2a7a45]">
          Aman &amp; tersimpan
        </span>
      </div>

      <FormField id="detail" label="Detail kebutuhan" required>
        <textarea
          id="detail"
          className="input min-h-[160px] resize-y"
          value={form.detail}
          onChange={(event) => setField("detail", event.target.value)}
          placeholder="Contoh: butuh landing page untuk kafe, sudah ada logo dan menu."
          required
          minLength={10}
          maxLength={4000}
        />
      </FormField>

      {status && <FormStatusMessage status={status} />}

      <button
        type="submit"
        disabled={loading}
        className="btn-primary mt-5 w-full justify-center disabled:opacity-60"
      >
        {loading ? "Menyimpan..." : "Kirim Permintaan"} <span aria-hidden>→</span>
      </button>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-[#6a7687]">
        <span>Atau hubungi langsung:</span>
        {waHref && (
          <a
            href={waHref}
            target="_blank"
            rel="noopener"
            className="font-semibold text-[#1f7a44] hover:underline"
          >
            WhatsApp
          </a>
        )}
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener"
          className="font-semibold text-[#c45516] hover:underline"
        >
          Instagram {profile.instagramHandle}
        </a>
      </div>
      <p className="mt-3 text-[12px] leading-5 text-[#8a93a1]">
        Dengan mengirim form, detail kebutuhan Anda disimpan untuk keperluan tindak lanjut
        konsultasi. Lanjutkan percakapan via WA / Instagram.
      </p>
    </form>
  );
}
