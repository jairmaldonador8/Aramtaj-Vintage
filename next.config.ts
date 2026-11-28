import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Dev only: lets a phone on the same Wi-Fi open the dev server by the computer's
  // local IP (http://192.168.x.x:3000). Next blocks other hosts by default. No effect in production.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*"],
  partialPrefetching: true,
  // Dev only: hide the floating "N" indicator so it doesn't cover the Circle tab during client demos.
  devIndicators: false,
  images: {
    // Product photos served by Shopify's CDN once the catalog is connected.
    remotePatterns: [
      { protocol: "https", hostname: "cdn.shopify.com" },
      // Aram's Instagram posts and reel covers (home "Available in Stories" band).
      { protocol: "https", hostname: "**.cdninstagram.com" },
      { protocol: "https", hostname: "**.fbcdn.net" },
    ],
    // 85 for the hero photo (premium sharpness); 75 is the default elsewhere.
    qualities: [75, 85],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
