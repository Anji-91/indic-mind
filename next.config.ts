import type { NextConfig } from "next";

// Only static public pages. Daily selections and saved progress use the
// browser's current date and storage even when the document is reused.
const publicPages = [
  "/", "/lab/", "/lab/:slug/", "/learn/", "/learn/:slug/", "/daily/", "/dilemma/", "/paths/", "/philosophers/", "/philosophers/:slug/",
  "/wisdom/:slug/", "/library/", "/workbook/", "/questions/", "/arena/",
  "/life/", "/explore/", "/decisions/:slug/"
];
const nextConfig: NextConfig = {
  devIndicators: false, reactStrictMode: true, poweredByHeader: false, trailingSlash: true,
  async headers() {
    return publicPages.map(source => ({
      source,
      headers: [{key:"Cache-Control",value:"public, max-age=600, stale-while-revalidate=300"}]
    }));
  }
};
export default nextConfig;
