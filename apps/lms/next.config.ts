import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "plus.unsplash.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/students",
        destination: "/student",
        permanent: true,
      },
      {
        source: "/students/:path*",
        destination: "/student/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
