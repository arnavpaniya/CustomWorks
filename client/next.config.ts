import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Remote logos are rendered directly. Keeping the optimizer disabled
    // prevents this app from becoming a proxy for arbitrary remote URLs.
    unoptimized: true,
    remotePatterns: [],
    deviceSizes: [360, 640, 768, 1024, 1280],
    imageSizes: [32, 48, 64, 96, 128, 256],
    minimumCacheTTL: 60 * 60 * 24,
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion", "@base-ui/react"],
  },
};

export default nextConfig;
