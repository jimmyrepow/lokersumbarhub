const REMOTE_MODES = new Set(["supabase", "prisma", "postgres", "postgresql"]);

export function isRemoteDb(): boolean {
  return REMOTE_MODES.has(String(process.env.DATA_MODE || "local").trim().toLowerCase());
}
