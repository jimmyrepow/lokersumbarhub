import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/tugaskawan/lib/auth/session";
import { handleApiError, jsonError, jsonOk, readJson, str } from "@/tugaskawan/lib/http/json";
import { validatePortfolioInput } from "@/tugaskawan/lib/validation/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const items = await prisma.portfolioItem.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
    return jsonOk({ ok: true, items });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const body = await readJson(req);
    if (!body) return jsonError("Data tidak valid.", 400);
    const validation = validatePortfolioInput(body);
    if (!validation.ok) return jsonError(validation.error, 400);

    const existing = await prisma.portfolioItem.findUnique({ where: { slug: validation.data.slug } });
    if (existing) return jsonError("Slug sudah dipakai. Ganti judul atau slug.", 409);

    const item = await prisma.portfolioItem.create({ data: validation.data });
    return jsonOk({ ok: true, item }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    if (!(await getAdminSession())) return jsonError("Belum login.", 401);
    const body = await readJson(req);
    const id = str(body?.id, 64);
    if (!id || !body) return jsonError("ID tidak valid.", 400);

    const current = await prisma.portfolioItem.findUnique({ where: { id } });
    if (!current) return jsonError("Item tidak ditemukan.", 404);

    const validation = validatePortfolioInput({ ...current, ...body });
    if (!validation.ok) return jsonError(validation.error, 400);

    if (validation.data.slug !== current.slug) {
      const clash = await prisma.portfolioItem.findUnique({ where: { slug: validation.data.slug } });
      if (clash) return jsonError("Slug sudah dipakai.", 409);
    }

    const item = await prisma.portfolioItem.update({ where: { id }, data: validation.data });
    return jsonOk({ ok: true, item });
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

    await prisma.portfolioItem.delete({ where: { id } });
    return jsonOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
