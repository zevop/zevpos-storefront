'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import type { Picture } from '@/lib/types';

/*
 * The basket, kept on the customer's phone (localStorage), one per branch.
 * Prices here are for showing; ZevPOS prices the order again when it's
 * placed, so a stale basket can never undercharge.
 */

export interface BasketLine {
  /** The size and choices together, so the same thing twice adds up. */
  key: string;
  item: string;
  slug: string;
  name: string;
  variant: string;
  /** "Large", or null when the item has one size. */
  variantName: string | null;
  choices: { id: string; name: string; price: number }[];
  /** One of it, with its choices, in minor units. */
  unitPrice: number;
  quantity: number;
  picture: Picture | null;
}

export interface PlacedRef {
  id: string;
  number: string;
  placedAt: string;
}

interface BasketState {
  ready: boolean;
  lines: BasketLine[];
  count: number;
  subtotal: number;
  add: (line: Omit<BasketLine, 'key'>) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
  orders: PlacedRef[];
  remember: (order: PlacedRef) => void;
  /** The last thing added, for the "Added" note. */
  added: { name: string; at: number } | null;
}

const Ctx = createContext<BasketState | null>(null);

export const MAX_QUANTITY = 99;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private browsing with storage full: the basket lasts the visit.
  }
}

export function BasketProvider({ branchId, children }: { branchId: string; children: ReactNode }) {
  const linesKey = `zevpos:basket:${branchId}`;
  const ordersKey = `zevpos:orders:${branchId}`;
  const [ready, setReady] = useState(false);
  const [lines, setLines] = useState<BasketLine[]>([]);
  const [orders, setOrders] = useState<PlacedRef[]>([]);
  const [added, setAdded] = useState<BasketState['added']>(null);

  useEffect(() => {
    // Read once in the browser: the server never knows what's in a basket.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLines(read<BasketLine[]>(linesKey, []));
    setOrders(read<PlacedRef[]>(ordersKey, []));
    setReady(true);
    // Another tab changing the basket.
    const onStorage = (e: StorageEvent) => {
      if (e.key === linesKey) setLines(read<BasketLine[]>(linesKey, []));
      if (e.key === ordersKey) setOrders(read<PlacedRef[]>(ordersKey, []));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [linesKey, ordersKey]);

  // Saved only once the saved basket has been read, or it would be emptied.
  useEffect(() => {
    if (ready) write(linesKey, lines);
  }, [ready, lines, linesKey]);

  const add = useCallback((line: Omit<BasketLine, 'key'>) => {
    const key = [line.variant, ...line.choices.map((c) => c.id).sort()].join('|');
    setLines((now) => {
      const found = now.find((l) => l.key === key);
      if (found) {
        return now.map((l) =>
          l.key === key ? { ...l, quantity: Math.min(MAX_QUANTITY, l.quantity + line.quantity), unitPrice: line.unitPrice } : l,
        );
      }
      return [...now, { ...line, key }];
    });
    setAdded({ name: line.name, at: Date.now() });
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setLines((now) =>
      quantity <= 0
        ? now.filter((l) => l.key !== key)
        : now.map((l) => (l.key === key ? { ...l, quantity: Math.min(MAX_QUANTITY, quantity) } : l)),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const remember = useCallback(
    (order: PlacedRef) => {
      setOrders((now) => {
        const next = [order, ...now.filter((o) => o.id !== order.id)].slice(0, 20);
        write(ordersKey, next);
        return next;
      });
    },
    [ordersKey],
  );

  const value = useMemo<BasketState>(
    () => ({
      ready,
      lines,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      subtotal: lines.reduce((n, l) => n + l.unitPrice * l.quantity, 0),
      add,
      setQuantity,
      clear,
      orders,
      remember,
      added,
    }),
    [ready, lines, add, setQuantity, clear, orders, remember, added],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useBasket(): BasketState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useBasket is used inside BasketProvider.');
  return ctx;
}
