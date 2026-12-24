import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { JsonLd } from '@/components/JsonLd';
import { SetupGuide } from '@/components/SetupGuide';
import { ItemView } from '@/components/store/ItemView';
import { ProductCard } from '@/components/store/ProductCard';
import { branchMenu } from '@/lib/data';
import { isSoldOut, toRow } from '@/lib/menu';
import { itemSchema } from '@/lib/schema';
import { siteUrl } from '@/lib/site';
import type { Item } from '@/lib/types';
import { attempt, ZevposProblem } from '@/lib/zevpos';

/* One item: /lekki-phase-1/jollof-rice. */

export const revalidate = 300;
export function generateStaticParams() {
  return [];
}

async function find(branch: string, slug: string) {
  const m = await branchMenu(branch);
  const item = m?.items.find((i) => i.slug === slug);
  return m && item ? { m, item } : null;
}

const plain = (s: string | null) => s?.replace(/[#*_`>[\]]/g, '').replace(/\s+/g, ' ').trim() ?? '';

export async function generateMetadata({ params }: PageProps<'/[branch]/[item]'>): Promise<Metadata> {
  const { branch, item: slug } = await params;
  const found = await find(branch, slug).catch(() => null);
  if (!found) return {};
  const { m, item } = found;
  const description = item.seo.description ?? (plain(item.summary) || plain(item.description).slice(0, 160));
  const picture = item.picture ?? item.gallery[0];
  return {
    title: item.seo.title ?? item.name,
    description: description || undefined,
    alternates: { canonical: `/${m.slug}/${item.slug}` },
    openGraph: {
      title: item.seo.title ?? `${item.name} · ${m.business.name}`,
      description: description || undefined,
      ...(picture ? { images: [{ url: picture.sizes['1280'] ?? picture.url }] } : {}),
    },
  };
}

function taxNote(item: Item): string | null {
  if (!item.taxes.length) return null;
  const name = (t: Item['taxes'][number]) =>
    `${t.name} (${(t.rate_bps / 100).toLocaleString('en', { maximumFractionDigits: 2 })}%)`;
  const inc = item.taxes.filter((t) => t.inclusive);
  const exc = item.taxes.filter((t) => !t.inclusive);
  return [
    inc.length ? `Prices include ${inc.map(name).join(' and ')}.` : '',
    exc.length ? `${exc.map(name).join(' and ')} is added when you pay.` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

export default async function ItemPage({ params }: PageProps<'/[branch]/[item]'>) {
  const { branch: branchSlug, item: slug } = await params;
  const found = await attempt(() => find(branchSlug, slug));
  if (found instanceof ZevposProblem) return <SetupGuide problem={found} />;
  if (!found) notFound();

  const { m, item } = found;
  const pictures = [item.picture, ...item.gallery].filter(
    (p, i, all): p is NonNullable<typeof p> => !!p && all.findIndex((q) => q?.url === p.url) === i,
  );
  const category = m.categories.find((c) => c.id === item.category);
  const more = m.items
    .filter((i) => i.category === item.category && i.id !== item.id)
    .slice(0, 4)
    .map(toRow);

  return (
    <>
      <ItemView
        item={{
          id: item.id,
          slug: item.slug,
          name: item.name,
          summary: item.summary,
          descriptionHtml: item.description_html,
          pictures,
          sizeLabel: item.options[0]?.name ?? 'Size',
          sizes: item.variants.filter((v) => v.unavailable_reason !== 'not_sold_here' && v.price !== null),
          choices: item.choices,
          soldOut: isSoldOut(item),
          fields: item.fields.filter((f) => f.value?.trim()),
          taxNote: taxNote(item),
          category: category ? { name: category.name, slug: category.slug } : null,
        }}
      />

      {more.length > 0 && category && (
        <section aria-labelledby="more" className="page mt-14 lg:mt-20">
          <h2 id="more" className="font-display text-[21px] font-bold tracking-[-0.015em] text-ink sm:text-[24px]">
            More from {category.name}
          </h2>
          <ul className="mt-2 divide-y divide-rule sm:mt-5 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-9 sm:divide-y-0 lg:grid-cols-4">
            {more.map((r) => (
              <li key={r.slug}>
                <ProductCard row={r} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <JsonLd data={itemSchema(item, m.words, new URL(`/${m.slug}/${item.slug}`, siteUrl()).toString())} />
    </>
  );
}
