import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/tugaskawan/lib/auth/session";
import { handleApiError, jsonError, jsonOk, readJson, str } from "@/tugaskawan/lib/http/json";
import { validateReviewInput } from "@/tugaskawan/lib/validation/admin";
import { sendTelegramToAdmins } from "@/tugaskawan/lib/services/telegram";

export const dynamic = "force-dynamic";

const statuses = new Set(["PENDING", "SENT", "REPLIED", "CANCELLED"]);

export async function GET() {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const reviews = await prisma.reviewRequest.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
    return jsonOk({ ok: true, reviews });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const body = await readJson(req);
    if (!body) return jsonError("Data tidak valid.", 400);
    const validation = validateReviewInput(body);
    if (!validation.ok) return jsonError(validation.error, 400);

    const review = await prisma.reviewRequest.create({
      data: {
        ...validation.data,
        token: randomBytes(16).toString("hex"),
      },
    });
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
    await sendTelegramToAdmins(
      [
        `🔗 PERMINTAAN REVIEW BARU - ${review.clientName}`,
        `Kontak: ${review.contact}`,
        `Tautan: ${siteUrl}/review/${review.token}`,
        `Pesan: ${review.message}`,
        "Balas pesan ini lewat bot dengan foto + caption review untuk langsung menyimpan testimoni.",
      ].join("\n"),
    );
    return jsonOk({ ok: true, review }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const body = await readJson(req);
    const id = str(body?.id, 64);
    const status = str(body?.status, 30);
    if (!id || !body) return jsonError("ID tidak valid.", 400);
    if (status && !statuses.has(status)) return jsonError("Status tidak valid.", 400);

    const review = await prisma.reviewRequest.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(status === "SENT" ? { sentAt: new Date() } : {}),
        ...(typeof body.notes === "string" ? { notes: str(body.notes, 1000) } : {}),
      },
    });
    return jsonOk({ ok: true, review });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const body = await readJson(req);
    const id = str(body?.id, 64);
    if (!id) return jsonError("ID tidak valid.", 400);

    await prisma.reviewRequest.delete({ where: { id } });
    return jsonOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
