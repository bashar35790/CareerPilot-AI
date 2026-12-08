import type { NextConfig } from "next";

function resolveBackendUrl(): string {
  if (process.env.BACKEND_URL) {
    return process.env.BACKEND_URL.replace(/\/$/, "");
  }

  // If the public API URL is absolute, it already points at the backend.
  const publicApiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (publicApiUrl && /^https?:\/\//.test(publicApiUrl)) {
    return new URL(publicApiUrl).origin;
  }

  if (process.env.NODE_ENV === "production") {
    console.warn(
      "[next.config] BACKEND_URL is not set; /api/v1 rewrites will target http://localhost:5000 and fail in production."
    );
  }

  return "http://localhost:5000";
}

const backendUrl = resolveBackendUrl();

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
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendUrl}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
