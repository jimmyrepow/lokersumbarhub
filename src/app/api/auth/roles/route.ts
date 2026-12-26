import { handleError, ok } from "@/lib/api";
import { listPublicRoles } from "@/lib/loker-accounts";

export async function GET() {
  try {
    return ok({ roles: await listPublicRoles() });
  } catch (error) {
    return handleError(error);
  }
}
