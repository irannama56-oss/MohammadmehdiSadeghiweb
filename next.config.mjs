/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ["react-router-dom"],
  },
  async redirects() {
    return [
      {
        source: "/projects",
        destination: "/project",
        permanent: true,
      },
      {
        source: "/admin/admin/:path*",
        destination: "/admin/:path*",
        permanent: true,
      },
      {
        source: "/blog/stop-guessing-at-responsive-bugs",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/blog/react-strictmode-cleanup-bug",
        destination: "/blog",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/fonts/:path*",
        destination: "/Projects/Mini-Project/Study-Timer/fonts/:path*",
      },
      {
        source: "/Projects/Web-Project/Sabz-Learn/server/users",
        destination: "/api/sabz/users",
      },
      {
        source: "/Projects/Web-Project/Sabz-Learn/server/comments",
        destination: "/api/sabz/comments",
      },
      {
        source: "/Projects/Web-Project/Sabz-Learn/courses",
        destination: "/Projects/Web-Project/Sabz-Learn/index.html",
      },
      {
        source: "/Projects/Web-Project/Sabz-Learn/courses/:slug",
        destination: "/Projects/Web-Project/Sabz-Learn/index.html",
      },
      {
        source: "/Projects/Web-Project/Sabz-Learn/login",
        destination: "/Projects/Web-Project/Sabz-Learn/index.html",
      },
      {
        source: "/Projects/Web-Project/Sabz-Learn/register",
        destination: "/Projects/Web-Project/Sabz-Learn/index.html",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/api/admin/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/assets/(music|Music)/:file",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET, OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "Range, Content-Type" },
          { key: "Cross-Origin-Resource-Policy", value: "cross-origin" },
        ],
      },
      {
        source: "/assets/(music|Music)/:file\\.(mp3|wav|ogg|m4a)",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      },
      {
        source: "/assets/Fonts/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/assets/(Images|previews)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/(favicon.*|apple-touch-icon.*|site\\.webmanifest)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/Projects/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
