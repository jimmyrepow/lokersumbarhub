export type ConsultationFormState = {
  detail: string;
};

export type ConsultationPayload = {
  detail: string;
  source: "website";
};

export type ConsultationRecord = {
  id: string;
  createdAt: Date;
  detail: string;
};

export type TelegramNotificationResult =
  | { ok: true; skipped: false }
  | { ok: false; skipped: boolean; reason?: string };

export type TelegramNotificationStatus = {
  sent: boolean;
  skipped?: boolean;
};

export type ConsultationResponse =
  | { ok: true; id: string; telegram: TelegramNotificationStatus }
  | { ok: false; error: string };

export type FormStatus = {
  type: "ok" | "err";
  msg: string;
};
