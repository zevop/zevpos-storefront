'use client';

import { useEffect, useState } from 'react';

import type { Order, OrderStatus } from '@/lib/types';

/** An order as /api/orders/[id] gives it. */
export interface TrackedOrder {
  id: string;
  number: string;
  status: OrderStatus;
  fulfilment: 'pickup' | 'delivery';
  due_at: string;
  name: string;
  note: string | null;
  currency: string;
  items: { id: string; name: string; quantity: number; choices: string[]; total: number }[];
  subtotal: number;
  tax: number;
  /** A delivery's area and fee, in the total; null for a pickup. */
  delivery: { area: string; fee: number } | null;
  total: number;
  due: number;
  created_at: string;
  cancel_reason: string | null;
}

/** Reads an order and keeps it fresh while it's still on its way. */
export function useOrder(id: string, every = 15_000) {
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [missing, setMissing] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let stop = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const read = async () => {
      try {
        const res = await fetch(`/api/orders/${id}`, { cache: 'no-store' });
        if (res.status === 404) {
          if (!stop) setMissing(true);
          return;
        }
        if (!res.ok) throw new Error(String(res.status));
        const o = (await res.json()) as TrackedOrder;
        if (stop) return;
        setOrder(o);
        setFailed(false);
        if (o.status === 'collected' || o.status === 'cancelled') return;
      } catch {
        if (!stop) setFailed(true);
      }
      if (!stop) timer = setTimeout(read, document.visibilityState === 'visible' ? every : every * 4);
    };
    read();
    const wake = () => {
      if (document.visibilityState === 'visible') {
        clearTimeout(timer);
        read();
      }
    };
    document.addEventListener('visibilitychange', wake);
    return () => {
      stop = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', wake);
    };
  }, [id, every]);

  return { order, missing, failed };
}

const PICKUP_TEXT: Record<OrderStatus, { title: string; detail: string }> = {
  accepted: { title: 'We’re on it', detail: 'Your order is in. We’ll have it ready for you.' },
  ready: { title: 'Ready to collect', detail: 'Give your order number to collect it.' },
  out_for_delivery: { title: 'On its way', detail: 'Your order is with the rider.' },
  collected: { title: 'Collected', detail: 'Enjoy, and thank you.' },
  cancelled: { title: 'Cancelled', detail: 'This order was cancelled.' },
};

const DELIVERY_TEXT: Record<OrderStatus, { title: string; detail: string }> = {
  ...PICKUP_TEXT,
  ready: { title: 'Ready', detail: 'It’s made, and goes out with a rider next.' },
  collected: { title: 'Delivered', detail: 'Enjoy, and thank you.' },
};

/** What to tell the customer: a delivery is never collected at the counter. */
export function statusText(order: Pick<Order, 'status' | 'fulfilment'>): { title: string; detail: string } {
  return (order.fulfilment === 'delivery' ? DELIVERY_TEXT : PICKUP_TEXT)[order.status];
}
