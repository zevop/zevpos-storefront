'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { money } from '@/lib/money';
import type { OrderStatus } from '@/lib/types';

import { CheckIcon } from '../icons';
import { useStore } from '../store/StoreProvider';
import { statusText, useOrder } from './useOrder';
import { AppBar } from '../store/AppBar';
import { EmptyState, secondaryAction } from '../EmptyState';
import { OrderSkeleton } from '../Skeletons';

const PICKUP_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'accepted', label: 'Received' },
  { status: 'ready', label: 'Ready' },
  { status: 'collected', label: 'Collected' },
];

const DELIVERY_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'accepted', label: 'Received' },
  { status: 'ready', label: 'Ready' },
  { status: 'out_for_delivery', label: 'On its way' },
  { status: 'collected', label: 'Delivered' },
];

/** "Today at 13:15", "Tomorrow at 8:00", "Sat 27 Dec at 9:30". */
export function whenLabel(iso: string): string {
  const at = new Date(iso);
  const day = (d: Date) => d.toDateString();
  const today = new Date();
  const tomorrow = new Date(Date.now() + 86_400_000);
  const time = at.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' });
  if (day(at) === day(today)) return `Today at ${time}`;
  if (day(at) === day(tomorrow)) return `Tomorrow at ${time}`;
  return `${at.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} at ${time}`;
}

export function OrderTracker({ id }: { id: string }) {
  const store = useStore();
  const placed = useSearchParams().get('placed') === '1';
  const { order, missing, failed } = useOrder(id);

  if (missing) {
    return (
      <main id="main-content" className="page grid min-h-[70dvh] place-items-center py-16 pt-[calc(var(--safe-top)+4rem)]">
        <EmptyState
          art="receipt"
          title="We can’t find that order"
          actions={
            <Link href={`/${store.branchSlug}/orders`} className={secondaryAction}>
              Your orders
            </Link>
          }
        >
          It may have been placed at another branch. Call {store.branchName} if you need it.
        </EmptyState>
      </main>
    );
  }

  if (!order) {
    return (
      <main id="main-content">
        <OrderSkeleton />
        {failed && (
          <p role="status" className="page max-w-xl! mt-4 text-[14px] text-ink-2">
            Can’t reach {store.businessName} just now. Still trying…
          </p>
        )}
      </main>
    );
  }

  const text = statusText(order);
  const STEPS = order.fulfilment === 'delivery' ? DELIVERY_STEPS : PICKUP_STEPS;
  const step = STEPS.findIndex((s) => s.status === order.status);
  const cancelled = order.status === 'cancelled';

  return (
    <>
    <AppBar title={`Order ${order.number}`} back={`/${store.branchSlug}/orders`} />
    <main id="main-content" className="page max-w-xl! pt-4 lg:pt-12">
      {placed && !cancelled && (
        <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--open)_12%,transparent)] px-3 py-1.5 text-[14px] font-semibold text-open motion-safe:animate-[rise_300ms_ease-out]">
          <CheckIcon width={16} height={16} /> Order placed
        </p>
      )}
      <h1 className="font-display text-[28px] font-extrabold leading-tight tracking-[-0.025em] text-ink" aria-live="polite">
        {text.title}
      </h1>
      <p className="mt-2 text-[16px] text-ink-2">{cancelled && order.cancel_reason ? order.cancel_reason : text.detail}</p>

      <div className="mt-6 overflow-hidden rounded-3xl border border-rule bg-card">
        <div className="flex items-end justify-between gap-4 p-5">
          <div>
            <p className="text-[13px] font-medium text-ink-3">Order number</p>
            <p className="tabular mt-1 whitespace-nowrap font-display text-[28px] font-extrabold leading-none tracking-[-0.02em] text-ink sm:text-[32px]">{order.number}</p>
          </div>
          <div className="text-right">
            <p className="text-[13px] font-medium text-ink-3">{order.fulfilment === 'delivery' ? 'Delivery' : 'Pickup'}</p>
            <p className="mt-1 whitespace-nowrap text-[15px] font-semibold text-ink">{whenLabel(order.due_at)}</p>
          </div>
        </div>
        {!cancelled && (
          <ol className="flex border-t border-rule px-5 py-4">
            {STEPS.map((s, i) => {
              const done = i <= step;
              return (
                <li key={s.status} className="relative flex flex-1 flex-col items-center gap-2 text-center">
                  {i > 0 && (
                    <span aria-hidden="true" className={`absolute right-1/2 top-[11px] h-[2px] w-full -translate-x-3 ${i <= step ? 'bg-accent' : 'bg-rule'}`} />
                  )}
                  <span
                    className={`relative grid size-6 place-items-center rounded-full transition-colors ${done ? 'bg-accent text-on-accent' : 'border-2 border-rule bg-card'}`}
                  >
                    {done && <CheckIcon width={13} height={13} />}
                  </span>
                  <span className={`text-[13px] ${i === step ? 'font-semibold text-ink' : done ? 'text-ink-2' : 'text-ink-3'}`}>{s.label}</span>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <section aria-labelledby="items" className="mt-6 rounded-3xl border border-rule bg-card p-5">
        <h2 id="items" className="text-[17px] font-bold text-ink">Your order</h2>
        <ul className="mt-3 space-y-3">
          {order.items.map((i) => (
            <li key={i.id} className="flex gap-3 text-[15px]">
              <span className="tabular w-6 shrink-0 font-semibold text-ink-2">{i.quantity}×</span>
              <span className="min-w-0 flex-1">
                <span className="text-ink">{i.name}</span>
                {i.choices.length > 0 && <span className="block text-[13px] text-ink-3">{i.choices.join(' · ')}</span>}
              </span>
              <span className="tabular shrink-0 text-ink">{money(i.total, order.currency)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1.5 border-t border-rule pt-4 text-[15px]">
          <div className="flex justify-between text-ink-2">
            <dt>Subtotal</dt>
            <dd className="tabular">{money(order.subtotal, order.currency)}</dd>
          </div>
          {/* Tax some prices already include isn't added twice: only what's on top shows here. */}
          {order.total - (order.delivery?.fee ?? 0) > order.subtotal && (
            <div className="flex justify-between text-ink-2">
              <dt>Tax added</dt>
              <dd className="tabular">{money(order.total - (order.delivery?.fee ?? 0) - order.subtotal, order.currency)}</dd>
            </div>
          )}
          {order.delivery && (
            <div className="flex justify-between gap-3 text-ink-2">
              <dt className="min-w-0 truncate">Delivery to {order.delivery.area}</dt>
              <dd className="tabular">{money(order.delivery.fee, order.currency)}</dd>
            </div>
          )}
          <div className="flex justify-between font-bold text-ink">
            <dt>Total</dt>
            <dd className="tabular">{money(order.total, order.currency)}</dd>
          </div>
          {order.tax > 0 && (
            <p className="pt-1 text-right text-[13px] text-ink-3">Includes {money(order.tax, order.currency)} tax</p>
          )}
        </dl>
        {!cancelled && order.due > 0 && (
          <p className="mt-4 rounded-2xl bg-paper-2 px-4 py-3 text-[14px] text-ink-2">
            Pay <span className="tabular font-semibold text-ink">{money(order.due, order.currency)}</span> {order.fulfilment === 'delivery' ? 'to the rider when it arrives.' : 'at the counter when you collect.'}
          </p>
        )}
      </section>

      <Link
        href={`/${store.branchSlug}`}
        className="mt-6 flex h-13 items-center justify-center rounded-2xl border border-rule bg-card text-[15px] font-semibold text-ink"
      >
        Back to the {store.words.list.toLowerCase()}
      </Link>
    </main>
    </>
  );
}
