import { prisma } from "@/lib/prisma";
import { ADMIN_PASSWORD, ADMIN_USERNAME } from "@/lib/admin-credentials";
import { hashPassword } from "./password";

let bootstrapPromise: Promise<void> | null = null;

async function run(): Promise<void> {
  const admins = await prisma.admin.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, username: true },
  });

  const primary = admins.find((a) => a.username === ADMIN_USERNAME) || admins[0];
  let primaryId = primary?.id;

  if (!primary) {
    const created = await prisma.admin.create({
      data: { username: ADMIN_USERNAME, passwordHash: await hashPassword(ADMIN_PASSWORD) },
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
