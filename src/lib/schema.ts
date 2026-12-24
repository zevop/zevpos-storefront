import type { BranchMenu } from './data';
import { DAY_NAMES, WEEKDAYS } from './hours';
import { firstPicture } from './menu';
import type { Item } from './types';
import type { Words } from './words';

/*
 * schema.org data, so search engines can show the business's hours, address
 * and prices in results.
 */

function major(minor: number, currency: string): string {
  const digits =
    new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions()
      .maximumFractionDigits ?? 2;
  return (minor / 10 ** digits).toFixed(digits);
}

export function offersOf(item: Item) {
  return item.variants
    .filter((v) => v.price !== null && v.unavailable_reason !== 'not_sold_here')
    .map((v) => ({
      '@type': 'Offer',
      ...(v.name ? { name: v.name } : {}),
      price: major(v.price as number, item.currency),
      priceCurrency: item.currency,
      availability: v.available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    }));
}

export function placeSchema(m: BranchMenu, url: string) {
  const hours = m.branch.hours;
  const food = m.words.schemaThing === 'MenuItem';
  return {
    '@context': 'https://schema.org',
    '@type': m.words.schemaPlace,
    name: `${m.business.name} · ${m.branch.name}`,
    url,
    ...(m.business.logo ? { image: m.business.logo.url } : {}),
    ...(m.branch.address ? { address: m.branch.address } : {}),
    ...(hours
      ? {
          openingHoursSpecification: WEEKDAYS.flatMap((day) =>
            (hours[day] ?? []).map((s) => ({
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: `https://schema.org/${DAY_NAMES[day]}`,
              opens: s.opens,
              closes: s.closes,
            })),
          ),
        }
      : {}),
    ...(food
      ? {
          currenciesAccepted: m.business.currency,
          hasMenu: {
            '@type': 'Menu',
            hasMenuSection: m.sections.map((s) => ({
              '@type': 'MenuSection',
              name: s.name,
              hasMenuItem: s.rows.map((r) => ({
                '@type': 'MenuItem',
                name: r.name,
                url: `${url}/${r.slug}`,
              })),
            })),
          },
        }
      : {}),
  };
}

export function itemSchema(item: Item, words: Words, url: string) {
  const picture = firstPicture(item);
  const offers = offersOf(item);
  return {
    '@context': 'https://schema.org',
    '@type': words.schemaThing,
    name: item.name,
    url,
    ...(item.summary || item.description
      ? { description: item.summary ?? item.description }
      : {}),
    ...(picture ? { image: [picture.sizes['1280'] ?? picture.url] } : {}),
    ...(offers.length ? { offers: offers.length === 1 ? offers[0] : offers } : {}),
  };
}
