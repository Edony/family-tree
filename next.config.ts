import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Hide the "N" button Next.js shows in the corner while developing.
  // Build and runtime errors still appear.
  devIndicators: false,
  // Do not copy the browser's console messages into the dev log. Writing them
  // there made the dev server rebuild and reload the page over and over.
  logging: {
    browserToTerminal: false,
  },
  partialPrefetching: true,
  // forbidden(): a memory kept for someone else shows "This isn't shared with you".
  experimental: {
    authInterrupts: true,
    // While developing, Next checks that every page opens at once. Hannah's pages are drawn in the browser (AfterLoad),
    // where it can't look, so it warned on each of them. Only pages that ask for the check get it; goes with AfterLoad.
    instantInsights: { validationLevel: "manual-warning" },
  },
  // Addresses from earlier rounds of the concept lead to the front page.
  async redirects() {
    return ["/collection-1", "/collection-2", "/concepts/:path*", "/concepts-2/:path*"].map((source) => ({
      source,
      destination: "/",
      permanent: false,
    }));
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
