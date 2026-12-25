import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReviewForm } from "@/tugaskawan/components/review/ReviewForm";
import { PageSection } from "@/tugaskawan/components/ui/PageSection";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kirim Review", robots: { index: false, follow: false } };

export default async function ReviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const review = await prisma.reviewRequest.findUnique({ where: { token } });
  if (!review) notFound();

  return (
    <PageSection tone="cream">
      <div className="mx-auto max-w-xl py-8">
        {review.status === "REPLIED" || review.status === "CANCELLED" ? (
          <div className="card p-8 text-center">
            <h1 className="font-display text-2xl font-bold text-brand-navy">
              {review.status === "REPLIED" ? "Review sudah dikirim" : "Tautan ditutup"}
            </h1>
            <p className="mt-3 text-[15px] text-[#556277]">
              {review.status === "REPLIED"
                ? "Terima kasih, masukan Anda sudah kami terima."
                : "Permintaan review ini sudah ditutup oleh admin."}
            </p>
          </div>
        ) : (
          <ReviewForm token={review.token} clientName={review.clientName} message={review.message} />
        )}
      </div>
    </PageSection>
  );
}
