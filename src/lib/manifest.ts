export type WebManifestRecord = Record<string, unknown>;

export function defaultWebManifest(): WebManifestRecord {
  return {
    name: "SUMBARHUB — Platform Informasi dan Layanan Sumatera Barat",
    short_name: "SUMBARHUB",
    description:
      "Satu tempat untuk menemukan peluang karier (LokerSumbarHub) dan dukungan akademik serta layanan kreatif (TugasKawan) di Sumatera Barat.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FFFFFF",
    theme_color: "#1255A0",
    lang: "id",
    dir: "ltr",
    categories: ["business", "jobs", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
    ],
    shortcuts: [
      { name: "LokerSumbarHub", short_name: "Loker", url: "/loker", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "TugasKawan", short_name: "TugasKawan", url: "/tugaskawan", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Cari Lowongan", short_name: "Lowongan", url: "/lowongan", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Artikel Karier", short_name: "Artikel", url: "/artikel", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}

export function sanitizeWebManifest(value: unknown): WebManifestRecord | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const json = JSON.stringify(value);
  if (!json || json.length > 16384) return null;
  if (/"(?:__proto__|constructor|prototype)"/.test(json)) return null;
  return JSON.parse(json) as WebManifestRecord;
}

function resolveUrl(value: unknown, origin: string): unknown {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return value;
  return `${origin}${value}`;
}

export function resolveWebManifest(raw: WebManifestRecord, origin: string): WebManifestRecord {
  const resolveNode = (node: unknown): unknown => {
    if (Array.isArray(node)) return node.map(resolveNode);
    if (!node || typeof node !== "object") return node;
    const out: WebManifestRecord = {};
    for (const [key, val] of Object.entries(node as WebManifestRecord)) {
      if (key === "src" || key === "url" || key === "start_url" || key === "scope") {
        out[key] = resolveUrl(val, origin);
      } else {
        out[key] = resolveNode(val);
      }
    }
    return out;
  };

  const resolved = resolveNode(raw) as WebManifestRecord;
  resolved.id = typeof resolved.id === "string" && resolved.id ? resolved.id : `${origin}/`;
  return resolved;
}

export function getRequestOrigin(request: Request, fallback: string): string {
  const proto = (request.headers.get("x-forwarded-proto") || request.headers.get("x-vercel-forwarded-proto") || "")
    .split(",")[0]
    .trim();
  const host = (request.headers.get("x-forwarded-host") || request.headers.get("host") || "")
    .split(",")[0]
    .trim();
  if (host) return `${proto || (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https")}://${host}`;
  return fallback;
}
