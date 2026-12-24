'use client';

import Link from 'next/link';

import { EmptyState, primaryAction, secondaryAction } from '@/components/EmptyState';
import { useStore } from '@/components/store/StoreProvider';

/* Something in a branch's store that isn't there: an item taken off, an old link. */
export default function BranchNotFound() {
  const store = useStore();
  const list = store.words.list.toLowerCase();
  return (
    <main id="main-content" className="page grid min-h-[70dvh] place-items-center py-16 pt-[calc(var(--safe-top)+4rem)]">
      <EmptyState
        art="lost"
        title="We can’t find that"
        actions={
          <>
            <Link href={`/${store.branchSlug}`} className={primaryAction}>
              See the {list}
            </Link>
            <Link href={`/${store.branchSlug}/search`} className={secondaryAction}>
              Search
            </Link>
          </>
        }
      >
        It may have been taken off the {list}, or the link is old.
      </EmptyState>
    </main>
  );
}
