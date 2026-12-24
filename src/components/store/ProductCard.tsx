'use client';

import Link from 'next/link';
import { useState } from 'react';

import type { MenuRow } from '@/lib/menu';

import { useBasket } from '../basket/BasketProvider';
import { CheckIcon, PlusIcon } from '../icons';
import { useStore } from './StoreProvider';
import { Thumb } from './Thumb';

/*
 * One product. On a phone it's a row, words on the left and the picture on
 * the right, the way people scan a delivery app; on wider screens a card with
 * the picture on top. The + adds it straight to the basket when there's
 * nothing to choose, and opens it when there is.
 */
export function ProductCard({ row }: { row: MenuRow }) {
  const store = useStore();
  const basket = useBasket();
  const [justAdded, setJustAdded] = useState(false);
  const href = `/${store.branchSlug}/${row.slug}`;

  const quickAdd = () => {
    if (!row.quickAdd) return;
    basket.add({
      item: row.slug,
      slug: row.slug,
      name: row.name,
      variant: row.quickAdd.variant,
      variantName: null,
      choices: [],
      unitPrice: row.quickAdd.price,
      quantity: 1,
      picture: row.picture,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const addButton =
    store.ordering && !row.soldOut ? (
      row.quickAdd ? (
        <button
          type="button"
          onClick={quickAdd}
          aria-label={`Add ${row.name} to basket`}
          className={`absolute bottom-2 right-2 grid size-9 place-items-center rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.14)] transition-[transform,background-color] duration-150 active:scale-90 ${justAdded ? 'bg-accent text-on-accent' : 'bg-card text-ink'}`}
        >
          {justAdded ? <CheckIcon width={18} height={18} /> : <PlusIcon width={18} height={18} />}
        </button>
      ) : (
        <Link
          href={href}
          aria-label={`Choose options for ${row.name}`}
          className="absolute bottom-2 right-2 grid size-9 place-items-center rounded-full bg-card text-ink shadow-[0_2px_8px_rgba(0,0,0,0.14)] transition-transform duration-150 active:scale-90"
        >
          <PlusIcon width={18} height={18} />
        </Link>
      )
    ) : null;

  const soldOut = row.soldOut && (
    <span className="absolute left-2 top-2 rounded-full bg-paper/90 px-2 py-0.5 text-[12px] font-semibold text-ink backdrop-blur">
      {store.words.soldOut}
    </span>
  );

  return (
    <div className="group relative flex gap-4 py-4 sm:flex-col sm:gap-0 sm:py-0">
      <Link href={href} className="min-w-0 flex-1 sm:order-2 sm:mt-3">
        <h3 className={`line-clamp-2 text-[16px] font-semibold leading-snug tracking-[-0.01em] ${row.soldOut ? 'text-ink-2' : 'text-ink'}`}>
          {row.name}
        </h3>
        {row.summary && <p className="mt-1 line-clamp-2 text-[14px] leading-relaxed text-ink-2">{row.summary}</p>}
        <p className="mt-2 flex flex-wrap items-baseline gap-x-2 text-[15px]">
          {row.price && (
            <span className={`tabular font-semibold ${row.soldOut ? 'text-ink-3' : 'text-ink'}`}>{row.price}</span>
          )}
          {row.hint && <span className="text-[13px] text-ink-3">{row.hint}</span>}
        </p>
      </Link>
      <div className="relative shrink-0 sm:order-1">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="block">
          <Thumb
            picture={row.picture}
            sizes="(min-width: 1280px) 280px, (min-width: 640px) 33vw, 112px"
            className={`size-28 rounded-2xl bg-paper-2 object-cover sm:aspect-[4/3] sm:h-auto sm:w-full ${row.soldOut ? 'opacity-55 grayscale-[50%]' : ''}`}
          />
        </Link>
        {soldOut}
        {addButton}
      </div>
    </div>
  );
}
