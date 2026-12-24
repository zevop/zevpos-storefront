import { money } from './money';
import type { Category, Item, Picture } from './types';

/*
 * Turns what the API sends into what the menu shows: items grouped under their
 * categories in the owner's order, priced at the branch, sold-out marked.
 */

/** Whether any size of the item is sold at this branch. */
export function soldHere(item: Item): boolean {
  return item.variants.some((v) => v.unavailable_reason !== 'not_sold_here' && v.price !== null);
}

export function isSoldOut(item: Item): boolean {
  return !item.variants.some((v) => v.available);
}

/** "₦4,900", or "from ₦3,500" when its sizes cost different amounts. */
export function priceLabel(item: Item): string | null {
  const prices = item.variants
    .filter((v) => v.price !== null && v.unavailable_reason !== 'not_sold_here')
    .map((v) => v.price as number);
  if (!prices.length) return null;
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const label = money(low, item.currency);
  return low === high ? label : `from ${label}`;
}

export function firstPicture(item: Item): Picture | null {
  return item.picture ?? item.gallery[0] ?? null;
}

/** A row on the menu, small enough to send to the browser for search. */
export interface MenuRow {
  slug: string;
  name: string;
  summary: string | null;
  price: string | null;
  soldOut: boolean;
  /** "3 sizes", "Choose a protein". */
  hint: string | null;
  picture: Picture | null;
  /**
   * Set when it can go straight in the basket from the menu: one size, sold
   * here and in stock, and nothing to choose. Anything else opens its page.
   */
  quickAdd: { variant: string; price: number } | null;
}

export interface MenuSection {
  id: string;
  name: string;
  description: string | null;
  /** The description as HTML, from the API (already safe). */
  descriptionHtml: string | null;
  /**
   * Picture cards when most of the section has pictures (a boutique, a
   * bakery's cakes), menu rows when most don't (a kitchen's dishes).
   */
  layout: 'rows' | 'cards';
  rows: MenuRow[];
}

function layoutOf(rows: MenuRow[]): MenuSection['layout'] {
  const pictured = rows.filter((r) => r.picture).length;
  return rows.length >= 2 && pictured / rows.length >= 0.6 ? 'cards' : 'rows';
}

function hint(item: Item): string | null {
  const sizes = item.variants.filter((v) => v.unavailable_reason !== 'not_sold_here');
  if (sizes.length > 1) return `${sizes.length} sizes`;
  if (item.choices.some((c) => c.min_select > 0)) return 'Choose options';
  if (item.choices.length) return 'Extras available';
  return null;
}

export function toRow(item: Item): MenuRow {
  return {
    slug: item.slug,
    name: item.name,
    summary: item.summary,
    price: priceLabel(item),
    soldOut: isSoldOut(item),
    hint: hint(item),
    picture: firstPicture(item),
    quickAdd: quickAddOf(item),
  };
}

function quickAddOf(item: Item): MenuRow['quickAdd'] {
  const sold = item.variants.filter((v) => v.unavailable_reason !== 'not_sold_here' && v.price !== null);
  const only = sold[0];
  if (sold.length !== 1 || !only?.available || item.choices.some((c) => c.min_select > 0)) return null;
  return { variant: only.id, price: only.price as number };
}

export function menuSections(categories: Category[], items: Item[]): MenuSection[] {
  const listed = items.filter(soldHere);
  const byCategory = new Map<string, Item[]>();
  for (const item of listed) {
    const key = item.category ?? '';
    byCategory.set(key, [...(byCategory.get(key) ?? []), item]);
  }
  const sections: MenuSection[] = [];
  for (const c of categories) {
    const rows = byCategory.get(c.id);
    if (!rows?.length) continue;
    const mapped = rows.map(toRow);
    sections.push({
      id: c.slug,
      name: c.name,
      description: c.description,
      descriptionHtml: c.description_html,
      layout: layoutOf(mapped),
      rows: mapped,
    });
    byCategory.delete(c.id);
  }
  // Items in no category, or in one the API didn't list, go last.
  const rest = [...byCategory.values()].flat();
  if (rest.length) {
    const mapped = rest.map(toRow);
    sections.push({
      id: 'more',
      name: sections.length ? 'More' : 'Everything',
      description: null,
      descriptionHtml: null,
      layout: layoutOf(mapped),
      rows: mapped,
    });
  }
  return sections;
}
