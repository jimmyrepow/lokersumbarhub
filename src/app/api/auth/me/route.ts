import { getCurrentUser, getPublicUser } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";

export async function GET() {
  try {
    const user = await getCurrentUser();
    return ok({ user: user ? getPublicUser(user) : null });
  } catch (error) {
    return handleError(error);
  }
}
