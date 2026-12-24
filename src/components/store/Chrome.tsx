'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { money } from '@/lib/money';
import type { Business } from '@/lib/types';

import { useBasket } from '../basket/BasketProvider';
import { BrandMark } from '../BrandMark';
import { BagTabIcon, ReceiptTabIcon, SearchIcon, SearchTabIcon, StoreTabIcon, VisitTabIcon } from '../icons';
import { useStore } from './StoreProvider';

/*
 * The store's frame. On a phone: a tab bar along the bottom, like an app, and
 * a "View basket" bar above it once something's in the basket. On wider
 * screens: a bar along the top with search and the basket.
 */

type Tab = { href: string; label: string; icon: (active: boolean) => ReactNode; badge?: number };

function useTabs(): { tabs: Tab[]; current: string } {
  const store = useStore();
  const basket = useBasket();
  const path = usePathname();
  const base = `/${store.branchSlug}`;
  const tabs: Tab[] = [
    { href: base, label: store.words.list, icon: (a) => <StoreTabIcon active={a} /> },
    { href: `${base}/search`, label: 'Search', icon: (a) => <SearchTabIcon active={a} /> },
    ...(store.ordering
      ? [
          { href: `${base}/basket`, label: 'Basket', icon: (a: boolean) => <BagTabIcon active={a} />, badge: basket.count },
          { href: `${base}/orders`, label: 'Orders', icon: (a: boolean) => <ReceiptTabIcon active={a} /> },
        ]
      : []),
    { href: `${base}/visit`, label: 'Visit', icon: (a) => <VisitTabIcon active={a} /> },
  ];
  // The longest tab address the page sits under; an item's page counts as the menu.
  const current =
    tabs
      .filter((t) => path === t.href || path.startsWith(`${t.href}/`))
      .sort((a, b) => b.href.length - a.href.length)[0]?.href ?? base;
  return { tabs, current };
}

/** Pages that are a step of their own (an item, the basket) hide the tab bar, as apps do. */
/*
 * A page with its own bar along the bottom (the item's Add, the basket's
 * Place order) puts the tab bar away while that bar shows, by rendering
 * <HideTabBar />. Everywhere else, the empty basket and a missing page
 * included, the tabs stay.
 */
const TabBarHidden = createContext<{ hide: () => () => void; hidden: boolean }>({
  hide: () => () => {},
  hidden: false,
});

export function TabBarProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0);
  const hide = useCallback(() => {
    setCount((n) => n + 1);
    return () => setCount((n) => n - 1);
  }, []);
  const value = useMemo(() => ({ hide, hidden: count > 0 }), [hide, count]);
  return <TabBarHidden.Provider value={value}>{children}</TabBarHidden.Provider>;
}

export function HideTabBar() {
  const { hide } = useContext(TabBarHidden);
  useEffect(() => hide(), [hide]);
  return null;
}

export function TabBar() {
  const store = useStore();
  const basket = useBasket();
  const path = usePathname();
  const { tabs, current } = useTabs();
  const { hidden } = useContext(TabBarHidden);
  const [bump, setBump] = useState(false);

  // The basket button gives a small hop each time something goes in.
  useEffect(() => {
    if (!basket.added) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBump(true);
    const t = setTimeout(() => setBump(false), 450);
    return () => clearTimeout(t);
  }, [basket.added]);

  if (hidden) return null;
  const side = tabs.filter((t) => !t.href.endsWith('/basket'));
  const basketHref = `/${store.branchSlug}/basket`;
  const onBasket = path === basketHref;
  // With ordering on, the basket sits in the middle: two tabs either side.
  const left = store.ordering ? side.slice(0, 2) : side;
  const right = store.ordering ? side.slice(2) : [];

  const tab = (t: Tab) => {
    const on = t.href === current;
    return (
      <li key={t.href} className="flex-1">
        <Link
          href={t.href}
          aria-current={on ? 'page' : undefined}
          onClick={(e) => {
            // As in apps: tapping the tab you're on takes you back to its top.
            if (!on) return;
            e.preventDefault();
            const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
          }}
          className={`flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${on ? 'text-accent' : 'text-ink-3 active:text-ink-2'}`}
        >
          {t.icon(on)}
          {t.label}
        </Link>
      </li>
    );
  };

  return (
    <nav
      aria-label="Store"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper/92 pb-[var(--safe-bottom)] pl-[var(--safe-left)] pr-[var(--safe-right)] backdrop-blur-xl backdrop-saturate-150 lg:hidden"
    >
      <ul className="mx-auto flex h-16 max-w-lg items-stretch">
        {left.map(tab)}
        {store.ordering && (
          <li className="relative flex w-[76px] shrink-0 justify-center">
            <Link
              href={basketHref}
              aria-current={onBasket ? 'page' : undefined}
              aria-label={basket.count ? `Basket, ${basket.count} ${basket.count === 1 ? 'item' : 'items'}, ${money(basket.subtotal, store.currency)}` : 'Basket'}
              className={`absolute -top-5 grid size-[60px] place-items-center rounded-full bg-accent text-on-accent shadow-[0_8px_22px_-6px_color-mix(in_srgb,var(--accent)_70%,black)] ring-[5px] ring-paper transition-transform duration-200 active:scale-95 ${bump ? 'scale-110' : 'scale-100'}`}
            >
              <BagTabIcon width={26} height={26} active />
              {basket.count > 0 && (
                <span className="tabular absolute -right-0.5 -top-0.5 grid h-[22px] min-w-[22px] place-items-center rounded-full bg-ink px-1.5 text-[12px] font-bold leading-none text-paper ring-2 ring-paper">
                  {basket.count > 99 ? '99+' : basket.count}
                </span>
              )}
            </Link>
            <span className={`mt-auto pb-2 text-[11px] font-medium ${onBasket ? 'text-accent' : 'text-ink-3'}`} aria-hidden="true">
              {basket.count ? money(basket.subtotal, store.currency) : 'Basket'}
            </span>
          </li>
        )}
        {right.map(tab)}
      </ul>
    </nav>
  );
}

/** Wider screens: the store's name, search, and the basket. */
export function TopBar({ business }: { business: Business }) {
  const store = useStore();
  const basket = useBasket();
  const router = useRouter();
  const { tabs, current } = useTabs();
  const base = `/${store.branchSlug}`;
  return (
    <header className="sticky top-0 z-40 hidden border-b border-rule bg-paper/90 backdrop-blur-xl backdrop-saturate-150 lg:block">
      <div className="page flex h-16 items-center gap-6">
        <Link href={base} className="flex min-w-0 items-center gap-3">
          <BrandMark business={business} size={34} />
          <span className="truncate font-display text-[17px] font-bold tracking-[-0.01em] text-ink">{business.name}</span>
        </Link>
        <form
          role="search"
          action={`${base}/search`}
          onSubmit={(e) => {
            e.preventDefault();
            const q = new FormData(e.currentTarget).get('q')?.toString().trim() ?? '';
            router.push(`${base}/search${q ? `?q=${encodeURIComponent(q)}` : ''}`);
          }}
          className="relative mx-auto w-full max-w-md"
        >
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" width={18} height={18} />
          <input
            name="q"
            type="search"
            placeholder={store.words.search}
            autoComplete="off"
            className="h-11 w-full rounded-full border border-rule bg-card pl-10 pr-4 text-[15px]! placeholder:text-ink-3 focus:border-ink-3 focus:outline-none"
          />
        </form>
        <nav aria-label="Store" className="flex items-center gap-1">
          {tabs
            .filter((t) => !t.href.endsWith('/search') && !t.href.endsWith('/basket'))
            .map((t) => (
              <Link
                key={t.href}
                href={t.href}
                aria-current={t.href === current ? 'page' : undefined}
                className={`rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors ${t.href === current ? 'bg-paper-2 text-ink' : 'text-ink-2 hover:text-ink'}`}
              >
                {t.label}
              </Link>
            ))}
          {store.ordering && (
            <Link
              href={`${base}/basket`}
              className="ml-2 inline-flex h-11 items-center gap-2.5 rounded-full bg-ink pl-4 pr-5 text-[14px] font-semibold text-paper transition-opacity hover:opacity-90"
            >
              <BagTabIcon width={20} height={20} />
              {basket.count ? (
                <span className="tabular">
                  {basket.count} · {money(basket.subtotal, store.currency)}
                </span>
              ) : (
                'Basket'
              )}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
