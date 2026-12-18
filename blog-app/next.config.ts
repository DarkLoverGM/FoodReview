import type { NextConfig } from "next";

// Origin of the njs API (API_URL in .env.local / docker-compose), e.g. http://localhost:3001
const apiOrigin = new URL(process.env.API_URL ?? "http://localhost:3001/api/v1").origin;

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
    // Photos go through Server Actions (up to 6 photos × 5MB + multipart overhead)
    serverActions: { bodySizeLimit: "32mb" },
  },
  // Old URLs (before the routes were renamed) keep working. Paths without a locale ("/popular") first get
  // one from the proxy, then land here. Temporary (307) while the route names may still change.
  async redirects() {
    const lang = ":lang(en|vi)";
    return [
      // /popular?spot=X listed one spot's reviews: that is now the search page's spot filter
      { source: `/${lang}/popular`, has: [{ type: "query", key: "spot" }], destination: "/:lang/search", permanent: false },
      // Top rated dishes now live on the home page (#top-rated)
      { source: `/${lang}/popular`, destination: "/:lang", permanent: false },
      { source: `/${lang}/top`, destination: "/:lang", permanent: false },
      { source: `/${lang}/results`, destination: "/:lang/search", permanent: false },
      { source: `/${lang}/post`, destination: "/:lang/reviews/new", permanent: false },
    ];
  },
  // Uploaded photos are stored by the API; serve them from this origin so <Image> treats them as local files.
  async rewrites() {
    return [{ source: "/uploads/:path*", destination: `${apiOrigin}/uploads/:path*` }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    // Pure static pages (e.g. auth routes) that only read locale dictionaries and never depend on API data.
    staticPage: {
      stale: 60 * 60 * 24, // 1 day in the Client Router Cache
      revalidate: 60 * 60 * 24 * 30, // 30 days on the server
      expire: 60 * 60 * 24 * 365, // 1 year
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      new URL('https://images.unsplash.com/**'),
      // Google profile photos (accounts created with "Continue with Google")
      new URL('https://lh3.googleusercontent.com/**'),
    ],
  },
  allowedDevOrigins: ['skinny-survivor-sniff.ngrok-free.dev'],
};

export default nextConfig;
