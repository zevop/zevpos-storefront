import type { Branch } from './types';

export function slugify(text: string): string {
  return (
    text
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'branch'
  );
}

/**
 * A web address for each branch, from its name: /lekki-phase-1. Two branches
 * with the same name get -2, -3 in the order the API lists them.
 */
export function branchSlugs(branches: Branch[]): Map<string, Branch> {
  const out = new Map<string, Branch>();
  for (const branch of branches) {
    const base = slugify(branch.name);
    let slug = base;
    for (let n = 2; out.has(slug); n++) slug = `${base}-${n}`;
    out.set(slug, branch);
  }
  return out;
}

export function slugOfBranch(branches: Branch[], id: string): string | null {
  for (const [slug, branch] of branchSlugs(branches)) {
    if (branch.id === id) return slug;
  }
  return null;
}
