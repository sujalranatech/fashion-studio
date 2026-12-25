import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    path: process.env.VERCEL ? "/_vercel/image" : "/_next/image",
    remotePatterns: (process.env.IMAGE_HOSTS || "images.unsplash.com").split(",").map(host => ({ protocol: "https" as const, hostname: host.trim(), port: "" })).filter(pattern => pattern.hostname),
  },
  experimental: {
    agentUpgrade: "security",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    ] }];
  },
};

export default nextConfig;
