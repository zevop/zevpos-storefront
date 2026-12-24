'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import { hasHours, openState } from '@/lib/hours';
import type { Branch } from '@/lib/types';

import { ChevronRightIcon, CloseIcon, PinIcon, SearchIcon } from '../icons';
import { useNow } from '../useNow';
import { EmptyState, secondaryAction } from '../EmptyState';

export const LAST_BRANCH_KEY = 'zevpos:branch';

export interface BranchEntry {
  slug: string;
  branch: Branch;
  /** Whether this site takes orders for it (the business's setting and the starter's). */
  ordering: boolean;
}

/*
 * The branches, to pick one: a search once there are enough to need it, a
 * filter for the ones open now, and grouped by city when they're spread
 * over more than one. The branch picked last time comes first.
 */
export function BranchFinder({ entries }: { entries: BranchEntry[] }) {
  const now = useNow();
  const [query, setQuery] = useState('');
  const [openOnly, setOpenOnly] = useState(false);
  const [last, setLast] = useState<string | null>(null);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from this browser
      setLast(localStorage.getItem(LAST_BRANCH_KEY));
    } catch {
      // Storage blocked: nothing to remember.
    }
  }, []);

  const anyHours = entries.some((e) => hasHours(e.branch.hours));
  const searchable = entries.length > 5;

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      if (q && !`${e.branch.name} ${e.branch.address ?? ''}`.toLowerCase().includes(q)) return false;
      if (openOnly && now && !(hasHours(e.branch.hours) && openState(e.branch.hours, now, e.branch.time_zone).open)) return false;
      return true;
    });
  }, [entries, query, openOnly, now]);

  const groups = useMemo(() => {
    const byCity = new Map<string, BranchEntry[]>();
    for (const e of shown) {
      const city = cityOf(e.branch.address);
      byCity.set(city, [...(byCity.get(city) ?? []), e]);
    }
    const cities = [...byCity.keys()];
    // Grouping only helps when there's more than one city and each is named.
    if (cities.length < 2 || cities.includes('')) return [{ city: '', entries: shown }];
    return cities
      .sort((a, b) => (byCity.get(b)?.length ?? 0) - (byCity.get(a)?.length ?? 0) || a.localeCompare(b))
      .map((city) => ({ city, entries: byCity.get(city) ?? [] }));
  }, [shown]);

  const lastEntry = !query && !openOnly ? entries.find((e) => e.slug === last) : undefined;

  return (
    <div>
      {(searchable || anyHours) && (
        <div className="flex flex-wrap items-center gap-2">
          {searchable && (
            <label className="relative flex h-12 min-w-0 flex-1 basis-60 items-center">
              <span className="sr-only">Find a branch</span>
              <SearchIcon width={20} height={20} className="pointer-events-none absolute left-4 text-ink-3" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find a branch or area"
                enterKeyHint="search"
                className="h-full w-full rounded-full border border-rule bg-card pl-12 pr-11 text-[16px] text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-ink-3 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear"
                  className="absolute right-2 grid size-8 place-items-center rounded-full text-ink-3 hover:bg-paper-2 hover:text-ink"
                >
                  <CloseIcon width={18} height={18} />
                </button>
              )}
            </label>
          )}
          {anyHours && (
            <button
              type="button"
              aria-pressed={openOnly}
              onClick={() => setOpenOnly((v) => !v)}
              className={`inline-flex h-12 shrink-0 items-center gap-2 rounded-full border px-4 text-[15px] font-medium transition-colors ${openOnly ? 'border-ink bg-ink text-paper' : 'border-rule bg-card text-ink hover:border-ink-3'}`}
            >
              <span aria-hidden="true" className={`size-2 rounded-full ${openOnly ? 'bg-paper' : 'bg-open'}`} />
              Open now
            </button>
          )}
        </div>
      )}

      {lastEntry && (
        <section aria-label="Where you went last time" className="mt-6">
          <h2 className="mb-2.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-ink-3">Last time</h2>
          <BranchCard entry={lastEntry} now={now} />
        </section>
      )}

      <p className="sr-only" aria-live="polite">
        {shown.length === entries.length ? '' : `${shown.length} of ${entries.length} branches`}
      </p>

      {shown.length === 0 ? (
        <EmptyState
          art={openOnly && !query ? 'closed' : 'search'}
          as="h2"
          title={openOnly && !query ? 'None are open right now' : 'No branch matches'}
          className="py-12"
          actions={
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setOpenOnly(false);
              }}
              className={secondaryAction}
            >
              Show every branch
            </button>
          }
        >
          {openOnly && !query ? 'You can still see their menus and order for later.' : 'Try another name or area.'}
        </EmptyState>
      ) : (
        groups.map((g) => (
          <section key={g.city || 'all'} aria-label={g.city || undefined} className="mt-6 first:mt-6">
            {g.city && (
              <h2 className="mb-2.5 flex items-baseline justify-between text-[13px] font-semibold uppercase tracking-[0.08em] text-ink-3">
                {g.city}
                <span className="tabular font-medium normal-case tracking-normal">{g.entries.length}</span>
              </h2>
            )}
            <ul className="space-y-3">
              {g.entries.map((e) => (
                <li key={e.branch.id}>
                  <BranchCard entry={e} now={now} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}

function BranchCard({ entry, now }: { entry: BranchEntry; now: Date | null }) {
  const { slug, branch, ordering } = entry;
  const state = now && hasHours(branch.hours) ? openState(branch.hours, now, branch.time_zone) : null;
  const [lead, ...rest] = state?.headline.split(' · ') ?? [];

  return (
    <Link
      href={`/${slug}`}
      className="group flex items-center gap-4 rounded-2xl border border-rule bg-card p-4 transition-[border-color,box-shadow] duration-150 hover:border-ink-3 hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)] sm:p-5"
    >
      <span
        aria-hidden="true"
        className="grid size-11 shrink-0 place-items-center self-start rounded-full bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] text-accent sm:size-12"
      >
        <PinIcon width={22} height={22} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-bold leading-snug tracking-[-0.01em] text-ink">{branch.name}</span>
        {branch.address && <span className="mt-0.5 block text-[14px] leading-snug text-ink-2">{branch.address}</span>}
        <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px]">
          {state ? (
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={`size-2 rounded-full ${state.open ? 'bg-open shadow-[0_0_0_3px_color-mix(in_srgb,var(--open)_18%,transparent)]' : 'bg-ink-3'}`}
              />
              <span className={`font-semibold ${state.open ? 'text-open' : 'text-ink'}`}>{lead}</span>
              {rest.length > 0 && <span className="text-ink-2">· {rest.join(' · ')}</span>}
            </span>
          ) : hasHours(branch.hours) ? (
            <span aria-hidden="true" className="h-[1em] w-28 rounded bg-paper-2" />
          ) : null}
          {ordering ? (
            <span className="font-semibold text-accent">Order ahead · about {branch.prep_minutes} min</span>
          ) : (
            <span className="text-ink-3">Menu only</span>
          )}
        </span>
      </span>
      <ChevronRightIcon
        width={20}
        height={20}
        className="shrink-0 text-ink-3 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink"
      />
    </Link>
  );
}

/** The last part of an address, which for most is the city: "…, Lagos". */
function cityOf(address: string | null): string {
  const part = address?.split(',').pop()?.trim() ?? '';
  return part.length > 1 && part.length < 30 && !/\d/.test(part) ? part : '';
}
