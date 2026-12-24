'use client';

import { EmptyState, primaryAction, secondaryAction } from '@/components/EmptyState';
import { RetryIcon } from '@/components/icons';

/* When a page can't be made: most often the shop's system can't be reached for a moment. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main-content" className="page grid min-h-dvh place-items-center py-16">
      <EmptyState
        art="trouble"
        title="This page can’t be shown right now"
        actions={
          <>
            <button type="button" onClick={reset} className={primaryAction}>
              <RetryIcon width={18} height={18} />
              Try again
            </button>
            {/* A full page load, so it works even when the app itself is in trouble. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className={secondaryAction}>
              Go to the start
            </a>
          </>
        }
      >
        Give it a moment and try again.
      </EmptyState>
    </main>
  );
}
