import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  watchOptions: {
    pollIntervalMs: 1000,
  },
  async rewrites() {
    const backendUrl = (process.env.BACKEND_URL || "http://localhost:5000").replace(
      /\/$/,
      ""
    );

    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendUrl}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
