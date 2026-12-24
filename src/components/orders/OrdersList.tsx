'use client';

import Link from 'next/link';

import { money } from '@/lib/money';

import { useBasket, type PlacedRef } from '../basket/BasketProvider';
import { ArrowRightIcon } from '../icons';
import { useStore } from '../store/StoreProvider';
import { whenLabel } from './OrderTracker';
import { statusText, useOrder } from './useOrder';
import { AppBar } from '../store/AppBar';
import { EmptyState, primaryAction } from '../EmptyState';
import { Bone } from '../Skeletons';

/* The orders placed from this phone at this branch. */
export function OrdersList() {
  const store = useStore();
  const { ready, orders } = useBasket();

  return (
    <>
    <AppBar title="Your orders" />
    <main id="main-content" className="page max-w-xl! pt-3 lg:pt-12">
      <h1 className="hidden font-display text-[28px] font-extrabold tracking-[-0.025em] text-ink lg:block">Your orders</h1>
      {!ready ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Bone key={i} className="h-[72px] rounded-2xl" />
          ))}
        </div>
      ) : orders.length ? (
        <ul className="space-y-3 lg:mt-6">
          {orders.map((o) => (
            <li key={o.id}>
              <OrderRow placed={o} href={`/${store.branchSlug}/orders/${o.id}`} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          art="receipt"
          as="h2"
          title="No orders yet"
          className="py-16"
          actions={
            store.ordering ? (
              <Link href={`/${store.branchSlug}`} className={primaryAction}>
                See the {store.words.list.toLowerCase()}
              </Link>
            ) : undefined
          }
        >
          Orders you place here show up so you can follow them.
        </EmptyState>
      )}
    </main>
    </>
  );
}

function OrderRow({ placed, href }: { placed: PlacedRef; href: string }) {
  // Only orders still on their way keep checking.
  const { order } = useOrder(placed.id, 30_000);
  const status = order ? statusText(order).title : null;
  const live = order && (order.status === 'accepted' || order.status === 'ready' || order.status === 'out_for_delivery');
  return (
    <Link href={href} className="flex items-center gap-4 rounded-3xl border border-rule bg-card p-4 transition-colors hover:border-ink-3">
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-[15px] font-semibold text-ink">
          <span className="tabular">{placed.number}</span>
          {order ? (
            <span
              className={`rounded-full px-2 py-0.5 text-[12px] font-semibold ${order.status === 'ready' ? 'bg-accent text-on-accent' : live ? 'bg-paper-2 text-ink' : 'bg-paper-2 text-ink-3'}`}
            >
              {status}
            </span>
          ) : (
            <Bone className="h-[22px] w-20 rounded-full" />
          )}
        </p>
        <p className="mt-1 text-[14px] text-ink-2">
          {order ? `${whenLabel(order.due_at)} · ${money(order.total, order.currency)}` : whenLabel(placed.placedAt)}
        </p>
      </div>
      <ArrowRightIcon className="shrink-0 text-ink-3" />
    </Link>
  );
}
