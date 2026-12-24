'use client';

import Link from 'next/link';

import { money } from '@/lib/money';

import { useBasket, type PlacedRef } from '../basket/BasketProvider';
import { ArrowRightIcon, ReceiptTabIcon } from '../icons';
import { useStore } from '../store/StoreProvider';
import { whenLabel } from './OrderTracker';
import { STATUS_TEXT, useOrder } from './useOrder';
import { AppBar } from '../store/AppBar';

/* The orders placed from this phone at this branch. */
export function OrdersList() {
  const store = useStore();
  const { ready, orders } = useBasket();

  return (
    <>
    <AppBar title="Your orders" />
    <main id="main-content" className="page max-w-xl! pt-3 lg:pt-12">
      <h1 className="hidden font-display text-[28px] font-extrabold tracking-[-0.025em] text-ink lg:block">Your orders</h1>
      {!ready ? null : orders.length ? (
        <ul className="space-y-3 lg:mt-6">
          {orders.map((o) => (
            <li key={o.id}>
              <OrderRow placed={o} href={`/${store.branchSlug}/orders/${o.id}`} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="py-16 text-center">
          <span className="mx-auto grid size-20 place-items-center rounded-3xl bg-paper-2 text-ink-3">
            <ReceiptTabIcon width={36} height={36} />
          </span>
          <p className="mt-6 font-display text-[22px] font-extrabold text-ink">No orders yet</p>
          <p className="mt-2 text-[15px] text-ink-2">Orders you place here show up so you can follow them.</p>
        </div>
      )}
    </main>
    </>
  );
}

function OrderRow({ placed, href }: { placed: PlacedRef; href: string }) {
  // Only orders still on their way keep checking.
  const { order } = useOrder(placed.id, 30_000);
  const status = order ? STATUS_TEXT[order.status].title : '…';
  const live = order && (order.status === 'accepted' || order.status === 'ready');
  return (
    <Link href={href} className="flex items-center gap-4 rounded-3xl border border-rule bg-card p-4 transition-colors hover:border-ink-3">
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-[15px] font-semibold text-ink">
          <span className="tabular">{placed.number}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[12px] font-semibold ${order?.status === 'ready' ? 'bg-accent text-on-accent' : live ? 'bg-paper-2 text-ink' : 'bg-paper-2 text-ink-3'}`}
          >
            {status}
          </span>
        </p>
        <p className="mt-1 text-[14px] text-ink-2">
          {order ? `${whenLabel(order.due_at)} · ${money(order.total, order.currency)}` : whenLabel(placed.placedAt)}
        </p>
      </div>
      <ArrowRightIcon className="shrink-0 text-ink-3" />
    </Link>
  );
}
