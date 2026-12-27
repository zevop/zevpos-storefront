import type { NextConfig } from "next";

/*
 * Kept to what every host runs: a Node server (ZevCloud, Docker, any VPS),
 * Vercel, Netlify and Cloudflare through OpenNext. See "Put it online" in the README.
 *
 * Cache Components ('use cache') is left off on purpose: Cloudflare's adapter
 * doesn't fully support it yet. Data is cached with fetch tags instead, which
 * every one of them does.
 */
/*
 * What a browser may do on the shop's pages (ZEVPO-177): nothing loads
 * from elsewhere but pictures, the page can't be framed by another site
 * to trick a customer into ordering, and the shop's address isn't sent
 * on to the sites it links to. Next writes small inline scripts for each
 * page, so scripts are this site's own and inline ones; styles too, for
 * the brand colours. Pictures come from ZevPOS's file host, any https.
 */
const SECURITY_HEADERS = [
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      // Hot reload needs eval while developing; a built shop never does.
      `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; "),
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  // Docker builds set NEXT_OUTPUT=standalone for a small image. Everywhere
  // else the normal output is what the host expects.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
