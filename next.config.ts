import type { NextConfig } from 'next';

/*
 * Kept to what every host runs: a Node server (ZevCloud, Docker, any VPS),
 * Vercel, Netlify and Cloudflare through OpenNext. See "Put it online" in the README.
 *
 * Cache Components ('use cache') is left off on purpose: Cloudflare's adapter
 * doesn't fully support it yet. Data is cached with fetch tags instead, which
 * every one of them does.
 */
const nextConfig: NextConfig = {
  // Docker builds set NEXT_OUTPUT=standalone for a small image. Everywhere
  // else the normal output is what the host expects.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  poweredByHeader: false,
};

export default nextConfig;
