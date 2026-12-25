export const consultationLimits = {
  detail: 4000,
  minDetail: 10,
} as const;

export const consultationMessages = {
  detailTooShort: "Detail kebutuhan minimal 10 karakter.",
  saveFailed: "Gagal menyimpan. Coba lagi atau hubungi via Instagram.",
  success:
    "Permintaan tersimpan. Lanjutkan via WhatsApp atau Instagram agar kami bisa menindaklanjuti.",
} as const;
