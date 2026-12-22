import type { NextConfig } from "next";

const wordpress = new URL(process.env.WPAM_API_URL ?? "http://localhost/wp-json/wpam/v1");
const isLocalWordpress = ["localhost", "127.0.0.1"].includes(wordpress.hostname);

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // stale: browser, revalidate: background refresh on the server, expire: hard limit (seconds).
  cacheLife: {
    catalog: { stale: 300, revalidate: 120, expire: 86400 },
    content: { stale: 300, revalidate: 600, expire: 604800 },
  },
  images: {
    // Browsers load photos straight from WordPress. Hosts with bot protection, such as Pantheon, refuse
    // the image service of Vercel. Set OPTIMIZE_IMAGES=true once the host allows it, for smaller files.
    unoptimized: process.env.OPTIMIZE_IMAGES !== "true",
    remotePatterns: [new URL("/wp-content/uploads/**", wordpress.origin)],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
    // Icons uploaded in WordPress. Served from this site as files that cannot run scripts.
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    dangerouslyAllowLocalIP: isLocalWordpress,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  async redirects() {
    // Addresses the WordPress site uses that have a new home here.
    return [
      { source: "/home", destination: "/", permanent: true },
      { source: "/my-account/lost-password", destination: "/forgot-password", permanent: false },
      { source: "/my-account/view-order/:id", destination: "/my-account/orders/:id", permanent: true },
      { source: "/my-account/edit-address", destination: "/my-account/addresses", permanent: true },
      { source: "/my-account/edit-account", destination: "/my-account/details", permanent: true },
    ];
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
