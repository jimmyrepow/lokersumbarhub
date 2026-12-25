import { fail, handleError } from "@/lib/api";

export async function POST() {
  try {
    return fail("Pendaftaran akun baru sedang ditutup. Saat ini hanya akun admin yang aktif.", 403);
  } catch (error) {
    return handleError(error);
  }
}
