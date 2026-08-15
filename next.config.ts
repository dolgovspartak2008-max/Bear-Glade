import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [375, 768, 1024, 1440, 1920],
    qualities: [75, 90],
  },
};

export default nextConfig;
