import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "customworks-kmr1.onrender.com" },
      { protocol: "https", hostname: "*.onrender.com" },
      { protocol: "https", hostname: "www.customworks.in" },
      { protocol: "https", hostname: "customworks.in" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
    deviceSizes: [640, 750, 828, 1080],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    minimumCacheTTL: 3600,
  },
  async rewrites() {
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://www.customworks.in").replace(/\/$/, "");
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks-kmr1.onrender.com/api";
    const apiHost = apiUrl.replace(/\/api\/?$/, "");
    return [
      {
        source: "/products/:path*",
        destination: `${appUrl}/products/:path*`,
      },
      {
        source: "/api/:path*",
        destination: `${apiHost}/api/:path*`,
      },
      {
        source: "/uploads/:path*",
        destination: `${apiHost}/uploads/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/api/products/images/:path*",
        headers: [
          { key: "Cross-Origin-Resource-Policy", value: "cross-origin" },
          { key: "Access-Control-Allow-Origin", value: "*" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
    ];
  },
};

export default nextConfig;
