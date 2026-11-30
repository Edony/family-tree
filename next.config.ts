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
