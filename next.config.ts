import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400, // 31 days
    deviceSizes: [640, 828, 1080, 1200, 1920],
    imageSizes: [32, 64, 128, 256, 384],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  async headers() {
    return [
      {
        // Apply these headers to all routes except keystatic and api
        source: "/((?!keystatic|api/keystatic).*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.youtube.com https://fonts.googleapis.com https://*.codesandbox.io https://*.csb.app; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob: https://*.vercel.app https://github-readme-stats.vercel.app https://github-readme-stats-eight-theta.vercel.app https://avatars.githubusercontent.com https://*.githubusercontent.com https://*.codesandbox.io https://*.csb.app https://images.unsplash.com https://*.github.com; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https://api.emailjs.com https://gql.hashnode.com https://*.codesandbox.io https://*.csb.app https://registry.npmjs.org https://cdn.jsdelivr.net wss://*.codesandbox.io wss://*.csb.app https://*.vercel.app; frame-src 'self' blob: data: https://www.youtube.com https://giscus.app https://*.codesandbox.io https://*.csb.app https://*.toolmate.co.in https://toolmate.co.in https://*.prahladinala.in https://prahladinala.in https://*.vercel.app; worker-src 'self' blob:;",
          },
        ],
      },
      {
        source: "/sw-notes.js",
        headers: [
          {
            key: "Service-Worker-Allowed",
            value: "/notes",
          },
          {
            key: "Cache-Control",
            value: "public, max-age=3600, must-revalidate",
          },
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/icons/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/(avatar.webp|profile.jpeg)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=2592000",
          },
        ],
      },
      {
        source: "/resume.pdf",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/contact",
        destination: "/#contact",
        permanent: true,
      },
      {
        source: "/terms",
        destination: "/terms-and-conditions",
        permanent: true,
      },
      {
        source: "/terms-of-service",
        destination: "/terms-and-conditions",
        permanent: true,
      },
      {
        source: "/tos",
        destination: "/terms-and-conditions",
        permanent: true,
      },
      {
        source: "/terms/:path*",
        destination: "/terms-and-conditions/:path*",
        permanent: true,
      },
      {
        source: "/privacy",
        destination: "/privacy-policy",
        permanent: true,
      },
      {
        source: "/privacy/:path*",
        destination: "/privacy-policy/:path*",
        permanent: true,
      },
      {
        source: "/privacy-policy/universal-ai-chat-pdf-exporter",
        destination: "/privacy-policy/universal-ai-chat-to-pdf-export",
        permanent: true,
      },
      {
        source: "/privacy-policy/universal-ai-chat-to-pdf-exporter",
        destination: "/privacy-policy/universal-ai-chat-to-pdf-export",
        permanent: true,
      },
      {
        source: "/privacy-policy/braintrainer",
        destination: "/privacy-policy/brain-trainer",
        permanent: true,
      },
      {
        source: "/privacy-policy/com.prahladinala.braintrainer",
        destination: "/privacy-policy/brain-trainer",
        permanent: true,
      },
      {
        source: "/privacy-policy/htmlcodeeditor",
        destination: "/privacy-policy/html-code-editor",
        permanent: true,
      },
      {
        source: "/privacy-policy/com.prahladinala.htmlcodeeditor",
        destination: "/privacy-policy/html-code-editor",
        permanent: true,
      },
      {
        source: "/privacy-policy/colorpicker",
        destination: "/privacy-policy/color-picker",
        permanent: true,
      },
      {
        source: "/privacy-policy/fullpagecapture",
        destination: "/privacy-policy/fullpage-capture",
        permanent: true,
      },
      {
        source: "/privacy-policy/full-page-capture",
        destination: "/privacy-policy/fullpage-capture",
        permanent: true,
      },
      {
        source: "/privacy-policy/habit-flow",
        destination: "/privacy-policy/habitflow",
        permanent: true,
      },
      {
        source: "/privacy-policy/com.prahladinala.habitflow",
        destination: "/privacy-policy/habitflow",
        permanent: true,
      },
      {
        source: "/admin/:path*",
        destination: "/keystatic/:path*",
        permanent: false,
      },
      {
        source: "/admin",
        destination: "/keystatic",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
