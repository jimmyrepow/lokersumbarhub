import { fail, handleError, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import { logAdminAction, makeUniqueSlug } from "@/lib/queries";
import { sanitizeArticleHtml } from "@/lib/sanitize-html";
import { z } from "zod";

const articleSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(5, "Judul minimal 5 karakter").max(200),
  excerpt: z.string().trim().min(10).max(400),
  content: z.string().trim().min(30).max(50000),
  categoryId: z.string().min(1),
  author: z.string().trim().min(2).default("Tim Redaksi LokerSumbarHub"),
  status: z.enum(["draft", "published", "scheduled"]).default("draft"),
  scheduledAt: z.string().optional(),
  readMinutes: z.number().int().min(1).max(30).default(4),
});

export async function POST(request: Request) {
  try {
    const admin = await requireUser(["admin"]);
    const data = articleSchema.parse(await readJson(request));
    const db = getDb();
    const now = new Date().toISOString();
    const id = `art-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const slug = makeUniqueSlug(data.title, (s) => db.articles.some((a) => a.slug === s));
    const article = {
      id,
      slug,
      title: data.title,
      excerpt: data.excerpt,
      content: sanitizeArticleHtml(data.content),
      categoryId: data.categoryId,
      coverColor: "#1255A0",
      author: data.author,
      status: data.status,
      scheduledAt: data.scheduledAt,
      publishedAt: data.status === "published" ? now : "",
      readMinutes: data.readMinutes,
      createdAt: now,
      updatedAt: now,
    };
    await mutateDb((draft) => {
      draft.articles.unshift(article);
    });
    await logAdminAction(admin, "create_article", "article", id, data.title);
    return ok({ article }, 201);
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireUser(["admin"]);
    const data = articleSchema.parse(await readJson(request));
    if (!data.id) return fail("ID artikel wajib diisi.", 400);
    let updated = false;
    await mutateDb((db) => {
      const target = db.articles.find((a) => a.id === data.id);
      if (!target) return;
      updated = true;
      Object.assign(target, data, { content: sanitizeArticleHtml(data.content), updatedAt: new Date().toISOString() });
      if (data.status === "published" && !target.publishedAt) target.publishedAt = new Date().toISOString();
    });
    if (!updated) return fail("Artikel tidak ditemukan.", 404);
    await logAdminAction(admin, "update_article", "article", data.id, data.title);
    return ok({ message: "Artikel diperbarui." });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await requireUser(["admin"]);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return fail("ID artikel wajib diisi.", 400);
    await mutateDb((db) => {
      db.articles = db.articles.filter((a) => a.id !== id);
    });
    await logAdminAction(admin, "delete_article", "article", id, "");
    return ok({ message: "Artikel dihapus." });
  } catch (error) {
    return handleError(error);
  }
}
