import type { MetadataRoute } from 'next';

import { branchMenu, site } from '@/lib/data';
import { siteUrl } from '@/lib/site';

export const revalidate = 3600;

/* Every branch's menu and everything on it, for search engines. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const at = (path: string) => new URL(path, base).toString();
  try {
    const s = await site();
    const menus = await Promise.all(s.branches.map((b) => branchMenu(b.slug)));
    return [
      ...(s.branches.length > 1 ? [{ url: at('/'), changeFrequency: 'weekly' as const }] : []),
      ...menus.flatMap((m) =>
        m
          ? [
              { url: at(`/${m.slug}`), changeFrequency: 'daily' as const, priority: 1 },
              ...m.items.map((i) => ({ url: at(`/${m.slug}/${i.slug}`), changeFrequency: 'weekly' as const })),
            ]
          : [],
      ),
    ];
  } catch {
    return [{ url: at('/') }];
  }
}
