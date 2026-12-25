import { fail, handleError, ok, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getDb, mutateDb } from "@/lib/db";
import { sanitizeWebManifest } from "@/lib/manifest";
import { logAdminAction } from "@/lib/queries";
import { z } from "zod";

const schema = z.object({
  siteName: z.string().min(3).optional(),
  tagline: z.string().min(3).optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
  address: z.string().optional(),
  heroHeadline: z.string().min(5).optional(),
  heroSubtext: z.string().min(10).optional(),
  employerCtaTitle: z.string().optional(),
  maintenanceMode: z.boolean().optional(),
  demoBanner: z.boolean().optional(),
  webManifest: z.unknown().optional(),
});

export async function GET() {
  return ok(getDb().settings);
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireUser(["admin"]);
    const parsed = schema.parse(await readJson(request));
    const { webManifest, ...settingsData } = parsed;
    let cleanManifest: Record<string, unknown> | null = null;
    if (webManifest !== undefined) {
      cleanManifest = sanitizeWebManifest(webManifest);
      if (!cleanManifest) return fail("Manifest web tidak valid atau terlalu besar (maks. 16 KB).", 400);
    }
    await mutateDb((db) => {
      db.settings = { ...db.settings, ...settingsData, updatedAt: new Date().toISOString() };
      if (cleanManifest) db.webManifest = cleanManifest;
    });
    await logAdminAction(admin, "update_settings", "website_settings", "1", [...Object.keys(settingsData), ...(cleanManifest ? ["webManifest"] : [])].join(", "));
    return ok({ message: "Pengaturan website disimpan." });
  } catch (error) {
    return handleError(error);
  }
}
