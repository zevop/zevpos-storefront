'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { BackIcon } from '../icons';

/*
 * A phone's top bar, as apps have: the page's name, a way back, and room
 * below the status bar. It keeps to the top while the page scrolls, with a
 * hairline once there's something under it. Wider screens use the store's
 * own top bar instead.
 */
export function AppBar({ title, back }: { title: string; back?: string }) {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const read = () => setScrolled(window.scrollY > 4);
    read();
    window.addEventListener('scroll', read, { passive: true });
    return () => window.removeEventListener('scroll', read);
  }, []);

  return (
    <header
      className={`sticky top-0 z-30 bg-paper/92 pt-[var(--safe-top)] backdrop-blur-xl backdrop-saturate-150 transition-shadow lg:hidden ${scrolled ? 'shadow-[0_1px_0_var(--rule)]' : ''}`}
    >
      <div className={`page flex h-14 items-center gap-1 ${back ? 'pl-[calc(var(--gutter-l)-0.5rem)]!' : ''}`}>
        {back && (
          <Link
            href={back}
            onClick={(e) => {
              if (window.history.length > 1) {
                e.preventDefault();
                router.back();
              }
            }}
            aria-label="Back"
            className="grid size-11 shrink-0 place-items-center rounded-full text-ink active:bg-paper-2"
          >
            <BackIcon width={22} height={22} />
          </Link>
        )}
        <h1 className="truncate text-[18px] font-bold tracking-[-0.01em] text-ink">{title}</h1>
      </div>
    </header>
  );
}
