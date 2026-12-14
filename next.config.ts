import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  cacheComponents: true,
  // Hide the Next.js "N" badge in local dev (it never shows on the live site).
  devIndicators: false,
  // Screenshots are mostly UI text, so serve them above the default 75 to keep them crisp.
  // Images are made at build time by scripts/build-images.mjs (Unosyn site-images v3), so the
  // server never resizes them. The loader picks the right prebuilt file for each size.
  images: { qualities: [75, 90], loader: "custom", loaderFile: "./src/lib/image-loader.ts" },
  // Prebuilt images have a content hash in their path, so browsers and Cloudflare may keep them a year.
  async headers() {
    const year = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    return [
      { source: "/_img/:path*", headers: year },
      { source: "/_icons/:path*", headers: year }, // tech logo sprite (scripts/build-icons.mjs), hashed name
    ];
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
