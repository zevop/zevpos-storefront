'use client';

import { EmptyState, primaryAction, secondaryAction } from '@/components/EmptyState';
import { RetryIcon } from '@/components/icons';
import { useStore } from '@/components/store/StoreProvider';

/* A page in a branch's store that can't be made: the store's frame stays. */
export default function BranchError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const store = useStore();
  return (
    <main id="main-content" className="page grid min-h-[70dvh] place-items-center py-16 pt-[calc(var(--safe-top)+4rem)]">
      <EmptyState
        art="trouble"
        title="This can’t be shown right now"
        actions={
          <>
            <button type="button" onClick={reset} className={primaryAction}>
              <RetryIcon width={18} height={18} />
              Try again
            </button>
            <a href={`/${store.branchSlug}`} className={secondaryAction}>
              See the {store.words.list.toLowerCase()}
            </a>
          </>
        }
      >
        We couldn’t reach {store.businessName} for a moment. Your basket is safe.
      </EmptyState>
    </main>
  );
}
