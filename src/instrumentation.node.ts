export async function bootstrapNodeRuntime() {
  try {
    const { ensureSingleAdmin } = await import("@/tugaskawan/lib/auth/bootstrap");
    await ensureSingleAdmin();
  } catch (error) {
    console.error("[Admin] Gagal menyiapkan akun admin TugasKawan:", error);
  }
  const mode = String(process.env.DATA_MODE || "local").trim().toLowerCase();
  if (!["supabase", "prisma", "postgres", "postgresql"].includes(mode)) return;
  const { preloadDb } = await import("@/lib/db");
  await preloadDb();
}
