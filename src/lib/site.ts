/*
 * The site's own address, for links search engines and social apps read
 * (sitemap, canonical links, share cards). Set SITE_URL to be sure; without
 * it, the address each host gives is used.
 */
export function siteUrl(): URL {
  const candidates = [
    process.env.SITE_URL,
    process.env.ZEVCLOUD_URL, // ZevCloud
    process.env.VERCEL_PROJECT_PRODUCTION_URL, // Vercel
    process.env.URL, // Netlify
    process.env.CF_PAGES_URL, // Cloudflare Pages
  ];
  for (const raw of candidates) {
    const value = raw?.trim();
    if (!value) continue;
    try {
      return new URL(/^https?:\/\//.test(value) ? value : `https://${value}`);
    } catch {
      // Not an address: try the next.
    }
  }
  return new URL(`http://localhost:${process.env.PORT ?? 3000}`);
}
