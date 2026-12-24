import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main-content" className="page grid min-h-dvh place-items-center py-16 text-center">
      <div className="max-w-md">
        <p className="font-display text-[64px] leading-none text-paper-3">404</p>
        <h1 className="mt-4 font-display text-[28px] leading-tight text-ink">We can’t find that page</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-ink-2">
          It may have moved, or it’s no longer on offer.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-12 items-center rounded-full bg-ink px-6 text-[15px] font-medium text-paper transition-opacity hover:opacity-90"
        >
          Go to the start
        </Link>
      </div>
    </main>
  );
}
