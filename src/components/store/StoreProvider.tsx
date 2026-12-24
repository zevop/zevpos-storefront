'use client';

import { createContext, useContext, type ReactNode } from 'react';

import type { Words } from '@/lib/words';

/** What every part of a branch's store needs to know. */
export interface StoreInfo {
  branchId: string;
  branchSlug: string;
  branchName: string;
  businessName: string;
  currency: string;
  words: Words;
  /** Whether this branch takes orders on the site. */
  ordering: boolean;
  /** The picture for things without one, with a dark-mode one when drawn for it. */
  fallback: { light: string; dark: string | null };
  dialCode: string;
}

const Ctx = createContext<StoreInfo | null>(null);

export function StoreProvider({ value, children }: { value: StoreInfo; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): StoreInfo {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useStore is used inside StoreProvider.');
  return ctx;
}
