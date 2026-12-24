'use client';

import { RetryIcon } from '@/components/icons';

/* When ZevPOS can't be read for a page that hasn't been shown before. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main-content" className="page grid min-h-dvh place-items-center py-16 text-center">
      <div className="max-w-md">
        <h1 className="font-display text-[28px] leading-tight text-ink">This page can’t be shown right now</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-ink-2">Give it a moment and try again.</p>
        <button
          type="button"
          onClick={reset}
          className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-medium text-paper transition-opacity hover:opacity-90"
        >
          <RetryIcon width={18} height={18} />
          Try again
        </button>
      </div>
    </main>
  );
}
