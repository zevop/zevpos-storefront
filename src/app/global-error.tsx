'use client';

import './globals.css';

import { EmptyState, primaryAction } from '@/components/EmptyState';
import { RetryIcon } from '@/components/icons';

/* When even the site's frame can't be made. It brings its own page, since the usual one failed. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body className="bg-paper font-sans text-ink antialiased">
        <main className="page grid min-h-dvh place-items-center py-16">
          <EmptyState
            art="trouble"
            title="The site can’t be shown right now"
            actions={
              <button type="button" onClick={reset} className={primaryAction}>
                <RetryIcon width={18} height={18} />
                Try again
              </button>
            }
          >
            Give it a moment and try again.
          </EmptyState>
        </main>
      </body>
    </html>
  );
}
