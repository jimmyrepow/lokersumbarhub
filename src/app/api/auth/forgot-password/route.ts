import { fail, getClientIp, handleError, ok, rateLimit, readJson } from "@/lib/api";
import { generateToken } from "@/lib/auth-crypto";
import { mutateDb } from "@/lib/db";
import { getSiteUrl } from "@/lib/seo";
import { z } from "zod";

async function sendResetEmail(email: string, resetUrl: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;
  const from = process.env.EMAIL_FROM || "no-reply@sumbarhub.id";
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: email,
        subject: "Atur ulang kata sandi SUMBARHUB",
        text: `Gunakan tautan berikut untuk mengatur ulang kata sandi (berlaku 1 jam):\n\n${resetUrl}\n\nAbaikan email ini jika Anda tidak memintanya.`,
      }),
      cache: "no-store",
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    if (!rateLimit(`forgot:${getClientIp(request)}`, 5, 60000)) return fail("Terlalu banyak permintaan. Coba lagi nanti.", 429);
    const { email } = z.object({ email: z.string().email().toLowerCase() }).parse(await readJson(request));
    const token = generateToken(20);
    const expires = new Date(Date.now() + 3600000).toISOString();
    const resetUrl = `${getSiteUrl().replace(/\/$/, "")}/reset-password?token=${encodeURIComponent(token)}`;
    let found = false;
    let accountEmail = "";

    await mutateDb((db) => {
      const user = db.users.find((u) => u.email === email && u.status === "active");
      if (!user) return;
      found = true;
      accountEmail = user.email;
      user.resetToken = token;
      user.resetTokenExpires = expires;
      user.updatedAt = new Date().toISOString();
      db.notifications.unshift({
        id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: user.id,
        title: "Permintaan atur ulang kata sandi",
        message: "Jika Anda meminta reset kata sandi, cek email terdaftar untuk tautan atur ulang yang berlaku 1 jam.",
        type: "system",
        link: "/lupa-password",
        read: false,
        createdAt: new Date().toISOString(),
      });
    });

    if (found) {
      const sent = await sendResetEmail(accountEmail, resetUrl);
      if (!sent) console.warn("[auth] Reset password diminta, tetapi email belum terkirim (RESEND_API_KEY belum diatur).");
    }

    // Never return the reset token to the browser: that would allow account takeover by email alone.
    return ok({ message: "Jika email terdaftar, tautan atur ulang kata sandi telah dikirim ke email Anda." });
  } catch (error) {
    return handleError(error);
  }
}
