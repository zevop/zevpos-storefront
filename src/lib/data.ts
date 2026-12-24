import 'server-only';

import { menuSections, soldHere, type MenuSection } from './menu';
import { branchSlugs } from './slug';
import type { Branch, Business, Category, Item } from './types';
import { wordsFor, type Words } from './words';
import { getBranches, getBusiness, getCategories, getItems } from './zevpos';

/* What each page reads, put together once. */

export interface Site {
  business: Business;
  words: Words;
  branches: Array<{ slug: string; branch: Branch }>;
}

export async function site(): Promise<Site> {
  const [business, branches] = await Promise.all([getBusiness(), getBranches()]);
  return {
    business,
    words: wordsFor(business.kind),
    branches: [...branchSlugs(branches)].map(([slug, branch]) => ({ slug, branch })),
  };
}

export interface BranchMenu extends Site {
  slug: string;
  branch: Branch;
  categories: Category[];
  /** Everything sold at this branch, in menu order. */
  items: Item[];
  sections: MenuSection[];
}

/** A branch's menu, or null when no branch has that address. */
export async function branchMenu(slug: string): Promise<BranchMenu | null> {
  const s = await site();
  const found = s.branches.find((b) => b.slug === slug);
  if (!found) return null;
  const [categories, all] = await Promise.all([getCategories(), getItems(found.branch.id)]);
  const items = all.filter(soldHere);
  return {
    ...s,
    slug,
    branch: found.branch,
    categories,
    items,
    sections: menuSections(categories, items),
  };
}
