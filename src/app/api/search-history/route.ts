import { fail, handleError, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import { z } from "zod";

export async function GET() {
  try {
    const user = await requireUser(["job_seeker"]);
    return ok({ keywords: getDb().searchHistory[user.id] ?? [] });
  } catch (error) {
    return handleError(error);
  }
}

const schema = z.object({
  userId: z.string().min(1),
  keywords: z.array(z.string().max(100)).max(10),
});

export async function POST(request: Request) {
  try {
    const user = await requireUser(["job_seeker"]);
    const { userId, keywords } = schema.parse(await readJson(request));
    if (user.id !== userId) return fail("Tidak diizinkan.", 403);
    await mutateDb((db) => {
      const history = db.searchHistory[userId] ?? [];
      const next = keywords.filter(Boolean).filter((k, i, arr) => arr.indexOf(k) === i);
      db.searchHistory[userId] = [...next, ...history.filter((h) => !next.includes(h))].slice(0, 10);
    });
    return ok({ message: "Riwayat pencarian disimpan." });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireUser(["job_seeker"]);
    const { searchParams } = new URL(request.url);
    await mutateDb((db) => {
      const keyword = searchParams.get("q");
      if (keyword) {
        db.searchHistory[user.id] = (db.searchHistory[user.id] ?? []).filter((k) => k !== keyword);
      } else {
        delete db.searchHistory[user.id];
      }
    });
    return ok({ message: "Riwayat pencarian dihapus." });
  } catch (error) {
    return handleError(error);
  }
}
