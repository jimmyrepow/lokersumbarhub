import { handleError, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import { z } from "zod";

export async function GET() {
  try {
    const user = await requireUser();
    return ok(getDb().notifications.filter((n) => n.userId === user.id).slice(0, 60));
  } catch (error) {
    return handleError(error);
  }
}

const patchSchema = z.object({ id: z.string().optional(), markAll: z.boolean().optional() });

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const data = patchSchema.parse(await readJson(request));
    await mutateDb((db) => {
      for (const n of db.notifications) {
        if (n.userId === user.id && (data.markAll || n.id === data.id)) n.read = true;
      }
    });
    return ok({ message: "Notifikasi diperbarui." });
  } catch (error) {
    return handleError(error);
  }
}
