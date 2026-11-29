import type { NextConfig } from "next";

// URL backend hanya dibaca di server (tidak memakai prefix NEXT_PUBLIC_).
const backendApiUrl = (process.env.BACKEND_API_URL || "http://127.0.0.1:3000/api").replace(/\/+$/, "");
const backendOrigin = new URL(backendApiUrl).origin;

const nextConfig: NextConfig = {
  // Uji E2E membangun ke folder terpisah agar tidak menimpa build utama.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  // Gambar unggahan (foto tempat, gambar rute) disajikan backend di /uploads;
  // diteruskan lewat origin web agar browser tidak perlu tahu URL backend.
  async rewrites() {
    return [{ source: "/uploads/:path*", destination: `${backendOrigin}/uploads/:path*` }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
