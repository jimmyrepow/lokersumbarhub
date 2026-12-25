/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/loker/lowongan", destination: "/lowongan", permanent: true },
      { source: "/loker/lowongan/:slug", destination: "/lowongan/:slug", permanent: true },
      { source: "/loker/perusahaan", destination: "/perusahaan", permanent: true },
      { source: "/loker/perusahaan/:slug", destination: "/perusahaan/:slug", permanent: true },
      { source: "/loker/artikel", destination: "/artikel", permanent: true },
      { source: "/loker/tentang", destination: "/tentang", permanent: true },
      { source: "/loker/kontak", destination: "/kontak", permanent: true },
      { source: "/loker/lapor", destination: "/lapor", permanent: true },
      { source: "/review/:token", destination: "/tugaskawan/review/:token", permanent: true },
      { source: "/portfolio", destination: "/tugaskawan/portfolio", permanent: true },
      { source: "/tugaskawan/layanan/olah-data", destination: "/tugaskawan/layanan/data", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
