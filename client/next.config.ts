import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  reactStrictMode: true,
  async headers() {
    const noindexPaths = ["/cart", "/checkout", "/dashboard", "/orders/:path*", "/saved-designs", "/wishlist", "/login", "/register", "/order-success"];
    return [{
      source: "/:path*",
      headers: [
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Content-Security-Policy-Report-Only", value: "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://checkout.razorpay.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src 'self' https: wss:; frame-src 'self' https://api.razorpay.com https://checkout.razorpay.com https://www.google.com https://maps.google.com" },
      ],
    }, ...noindexPaths.map((source) => ({ source, headers: [{ key: "X-Robots-Tag", value: source === "/dashboard" || source === "/orders/:path*" || source === "/saved-designs" || source === "/wishlist" || source === "/login" || source === "/register" ? "noindex, nofollow" : "noindex, follow" }] }))];
  },
  images: {
    // Remote logos are rendered directly. Keeping the optimizer disabled
    // prevents this app from becoming a proxy for arbitrary remote URLs.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "customworks-kmr1.onrender.com" },
      { protocol: "https", hostname: "*.onrender.com" },
      { protocol: "https", hostname: "www.customworks.in" },
      { protocol: "https", hostname: "customworks.in" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
    deviceSizes: [360, 640, 768, 1024, 1280],
    imageSizes: [32, 48, 64, 96, 128, 256],
    minimumCacheTTL: 60 * 60 * 24,
    formats: ["image/avif", "image/webp"],
  },
  async rewrites() {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://customworks-kmr1.onrender.com/api";
    const apiHost = apiUrl.replace(/\/api\/?$/, "");
    return [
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
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion", "@base-ui/react"],
  },
};

export default nextConfig;
