export type AdminLead = {
  id: string;
  createdAt: string;
  status: "NEW" | "CONTACTED" | "IN_PROGRESS" | "DONE" | "CANCELLED";
  name: string | null;
  contact: string | null;
  category: string;
  deadline: string | null;
  budget: string | null;
  detail: string;
  source: string;
};

export type AdminTestimonial = {
  id: string;
  createdAt: string;
  clientName: string;
  role: string | null;
  content: string;
  rating: number;
  photoUrl: string | null;
  published: boolean;
  source: string;
};

export type AdminReviewRequest = {
  id: string;
  createdAt: string;
  token: string;
  clientName: string;
  contact: string;
  channel: string;
  message: string;
  status: "PENDING" | "SENT" | "REPLIED" | "CANCELLED";
  sentAt: string | null;
  respondedAt: string | null;
  notes: string | null;
};

export type AdminPortfolioItem = {
  id: string;
  createdAt: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  image: string | null;
  points: string[];
  featured: boolean;
  active: boolean;
};

export type AdminBotPromo = {
  id: string;
  message: string;
  ctaUrl: string | null;
  instagramUrl: string | null;
  whatsapp: string | null;
  enabled: boolean;
  autoBroadcastEnabled: boolean;
  autoBroadcastTime: string;
  autoBroadcastLastDate: string | null;
  autoBroadcastTemplateId: string | null;
  updatedAt: string;
};

export type AdminBotAdmin = {
  id: string;
  chatId: string | null;
  username: string | null;
  label: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminBotSubscriber = {
  id: string;
  key: string;
  chatId: string;
  messageThreadId: number | null;
  isTopic: boolean;
  chatTitle: string | null;
  firstName: string | null;
  username: string | null;
  type: string;
  lastSeenAt: string;
};

export type AdminBotBroadcast = {
  id: string;
  title: string;
  message: string;
  ctaUrl: string | null;
  scope: "all" | "private" | "groups" | "topics" | "chat" | "topic";
  targetChatId: string | null;
  targetThreadId: number | null;
  enabled: boolean;
  sentCount: number;
  lastSentAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminBotSettings = {
  promo: AdminBotPromo;
  broadcasts: AdminBotBroadcast[];
  subscribers: AdminBotSubscriber[];
  subscriberCount: number;
  topicCount: number;
  groupCount: number;
  admins: AdminBotAdmin[];
  effectiveAdmins: string[];
  status: {
    tokenConfigured: boolean;
    chatIdConfigured: boolean;
    adminChatCount: number;
    siteUrl: string;
  };
};
