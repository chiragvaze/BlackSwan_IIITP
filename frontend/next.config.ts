import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Remove `output: "standalone"` — Vercel manages its own output format.
  // Only set this if self-hosting with Docker/Node.
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts", "framer-motion"],
  },
  // Allow images from any remote origin (swan logo, user avatars, etc.)
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
  // Silence the lockfile warning — our project root has a package-lock.json
  outputFileTracingRoot: require("path").join(__dirname, "../"),
};

export default nextConfig;
