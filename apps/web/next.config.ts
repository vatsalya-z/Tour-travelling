import type { NextConfig } from "next";

const ADMIN_URL = process.env.NEXT_PUBLIC_ADMIN_URL || "https://admin.tourtripholidays.com";
const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: {
    cpus: 1,
    agentUpgrade: false,
    optimizePackageImports: [
      "lucide-react",
      "react-icons",
      "react-icons/fa",
      "react-icons/fa6",
      "react-icons/gi",
    ],
  } as any,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },
  async headers() {
    const envSpecificHeaders = isProd
      ? [
          {
            source: "/images/:path*",
            headers: [
              {
                key: "Cache-Control",
                value: "public, max-age=31536000, immutable",
              },
            ],
          },
        ]
      : [
          {
            source: "/:path*",
            has: [
              {
                type: "header" as const,
                key: "sec-fetch-dest",
                value: "document",
              },
            ],
            headers: [
              {
                key: "Clear-Site-Data",
                value: '"cache"',
              },
            ],
          },
        ];

    return [
      ...envSpecificHeaders,
      {
        source: "/llms.txt",
        headers: [
          {
            key: "Content-Type",
            value: "text/plain; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/llms-full.txt",
        headers: [
          {
            key: "Content-Type",
            value: "text/plain; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/api/destinations",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/api/blogs",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate",
          },
        ],
      },
      {
        source: "/api/blogs/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate",
          },
        ],
      },
      {
        source: "/api/tours",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate",
          },
        ],
      },
      {
        source: "/api/tours/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate",
          },
        ],
      },
      {
        source: "/api/bookings/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate",
          },
        ],
      },
      {
        source: "/api/leads/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/odisha-golden-triangle-tour",
        destination: "/tours/odisha-golden-triangle-tour",
      },
      {
        source: "/odisha-art-craft-tour",
        destination: "/tours/odisha-art-craft-tour",
      },
      {
        source: "/odisha-textile-tour",
        destination: "/tours/odisha-textile-tour",
      },
      {
        source: "/odisha-tribal-tour",
        destination: "/tours/odisha-tribal-tour",
      },
      {
        source: "/odisha-wildlife-tour",
        destination: "/tours/odisha-wildlife-tour",
      },
      {
        source: "/complete-odisha-tour",
        destination: "/tours/complete-odisha-tour",
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/admin",
        destination: `${ADMIN_URL}/admin`,
        permanent: false,
      },
      {
        source: "/admin/:path*",
        destination: `${ADMIN_URL}/admin/:path*`,
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
