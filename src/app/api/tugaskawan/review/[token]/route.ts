import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit } from "@/lib/api";
import { handleApiError, jsonError, jsonOk, readJson } from "@/tugaskawan/lib/http/json";
import { sendTelegramMessage } from "@/tugaskawan/lib/services/telegram";
import { validateTestimonialInput } from "@/tugaskawan/lib/validation/admin";
import { site } from "@/tugaskawan/config/site";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ token: string }> };

export async function GET(req: Request, { params }: Params) {
  try {
    if (!rateLimit(`review-get:${getClientIp(req)}`, 60, 60000)) {
      return jsonError("Terlalu banyak permintaan. Coba lagi nanti.", 429);
    }
    const { token } = await params;
    const review = await prisma.reviewRequest.findUnique({ where: { token } });
    if (!review) return jsonError("Tautan review tidak ditemukan.", 404);
    if (review.status === "REPLIED") return jsonError("Review untuk tautan ini sudah dikirim.", 409);
    if (review.status === "CANCELLED") return jsonError("Tautan review sudah ditutup.", 409);
    return jsonOk({ ok: true, clientName: review.clientName, message: review.message });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request, { params }: Params) {
  try {
    const { token } = await params;
    if (!rateLimit(`review-post:${getClientIp(req)}:${token}`, 10, 10 * 60 * 1000)) {
      return jsonError("Terlalu banyak permintaan. Coba lagi nanti.", 429);
    }
    const review = await prisma.reviewRequest.findUnique({ where: { token } });
    if (!review) return jsonError("Tautan review tidak ditemukan.", 404);
    if (review.status === "REPLIED") return jsonError("Review untuk tautan ini sudah dikirim.", 409);
    if (review.status === "CANCELLED") return jsonError("Tautan review sudah ditutup.", 409);

    const body = await readJson(req);
    if (!body) return jsonError("Data review tidak valid.", 400);
    const validation = validateTestimonialInput({ ...body, clientName: body.clientName || review.clientName });
    if (!validation.ok) return jsonError(validation.error, 400);

    const testimonial = await prisma.testimonial.create({
      data: { ...validation.data, published: true, source: "review" },
    });
    await prisma.reviewRequest.update({
      where: { id: review.id },
      data: { status: "REPLIED", respondedAt: new Date() },
    });

    await sendTelegramMessage(
      [
        `⭐ REVIEW BARU - ${site.name}`,
        "",
        `Klien: ${testimonial.clientName}`,
        `Rating: ${testimonial.rating}/5`,
        "",
        testimonial.content,
      ].join("\n"),
    ).catch(() => undefined);

    return jsonOk({ ok: true, testimonial }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
