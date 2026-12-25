export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const mode = String(process.env.DATA_MODE || "local").trim().toLowerCase();
  if (!["supabase", "prisma", "postgres", "postgresql"].includes(mode)) return;
  const { preloadDb } = await import("@/lib/db");
  await preloadDb();
}
