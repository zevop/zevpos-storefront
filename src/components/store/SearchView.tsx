'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';

import type { MenuSection } from '@/lib/menu';
import { count } from '@/lib/words';

import { CloseIcon, SearchIcon } from '../icons';
import { ProductCard } from './ProductCard';
import { useStore } from './StoreProvider';
import { AppBar } from './AppBar';
import { EmptyState } from '../EmptyState';

const fold = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/* Search across names, descriptions and sections, as the customer types. */
export function SearchView({ sections }: { sections: MenuSection[] }) {
  const { words } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const input = useRef<HTMLInputElement>(null);

  // Keep the address in step, so a search can be shared or come back to.
  useEffect(() => {
    const t = setTimeout(() => {
      const q = query.trim();
      router.replace(q ? `${path}?q=${encodeURIComponent(q)}` : path, { scroll: false });
    }, 300);
    return () => clearTimeout(t);
  }, [query, path, router]);

  useEffect(() => {
    // On a computer, ready to type. (iOS raises the keyboard only on a tap.)
    if (window.matchMedia('(pointer: fine)').matches) input.current?.focus();
  }, []);

  const terms = fold(query).split(/\s+/).filter(Boolean);
  const results = useMemo(() => {
    if (!terms.length) return [];
    return sections.flatMap((s) =>
      s.rows.filter((r) => {
        const text = fold(`${r.name} ${r.summary ?? ''} ${s.name}`);
        return terms.every((t) => text.includes(t));
      }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sections, query]);

  return (
    <>
    <AppBar title="Search" />
    <main id="main-content" className="page max-w-3xl! pt-2 lg:pt-10">
      <form role="search" onSubmit={(e) => { e.preventDefault(); input.current?.blur(); }} className="relative">
        <label className="sr-only" htmlFor="q">{words.search}</label>
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" width={20} height={20} />
        <input
          ref={input}
          id="q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={words.search}
          autoComplete="off"
          autoCorrect="off"
          enterKeyHint="search"
          className="h-13 w-full rounded-2xl border border-rule bg-card pl-12 pr-12 placeholder:text-ink-3 focus:border-ink-3 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => { setQuery(''); input.current?.focus(); }}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-ink-3 hover:text-ink"
          >
            <CloseIcon width={18} height={18} />
          </button>
        )}
      </form>

      {!terms.length ? (
        <div className="mt-8">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-3">Sections</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`${path.replace(/\/search$/, '')}#${s.id}`} className="inline-flex h-10 items-center gap-2 rounded-full border border-rule bg-card px-4 text-[14px] font-medium text-ink hover:border-ink-3">
                  {s.name}
                  <span className="tabular text-[12px] text-ink-3">{s.rows.length}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : results.length ? (
        <>
          <p className="mt-5 text-[14px] text-ink-2" aria-live="polite">{count(results.length, words)}</p>
          <ul className="mt-1 divide-y divide-rule sm:mt-5 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-9 sm:divide-y-0 lg:grid-cols-3">
            {results.map((r) => (
              <li key={r.slug}>
                <ProductCard row={r} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div aria-live="polite">
          <EmptyState art="search" as="h2" title={`Nothing matches “${query.trim()}”`} className="py-16">
            Try another word, or fewer of them.
          </EmptyState>
        </div>
      )}
    </main>
    </>
  );
}
