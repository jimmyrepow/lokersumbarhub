import { prisma } from "@/lib/prisma";
import { hashPassword } from "./password";

const ADMIN_USERNAME = process.env.ADMIN_USERNAME?.trim() || "admin";

let bootstrapPromise: Promise<void> | null = null;

function fallbackPassword(): string {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Admin TugasKawan belum ada. Jalankan `npm run admin:password -- <kata-sandi-baru>` terlebih dahulu.");
  }
  return "admin123";
}

async function run(): Promise<void> {
  const admins = await prisma.admin.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, username: true },
  });

  const primary = admins.find((a) => a.username === ADMIN_USERNAME) || admins[0];
  let primaryId = primary?.id;

  if (!primary) {
    const created = await prisma.admin.create({
      data: { username: ADMIN_USERNAME, passwordHash: await hashPassword(fallbackPassword()) },
      select: { id: true },
    });
    primaryId = created.id;
  } else if (primary.username !== ADMIN_USERNAME) {
    await prisma.admin.update({
      where: { id: primary.id },
      data: { username: ADMIN_USERNAME },
    });
  }

  const extras = admins.filter((a) => a.id !== primaryId).map((a) => a.id);
  if (extras.length > 0) {
    await prisma.admin.deleteMany({ where: { id: { in: extras } } });
  }
}

export function ensureSingleAdmin(): Promise<void> {
  if (!bootstrapPromise) {
    bootstrapPromise = run().catch((error) => {
      bootstrapPromise = null;
      throw error;
    });
  }
  return bootstrapPromise;
}
