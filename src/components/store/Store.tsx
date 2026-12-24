'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import type { MenuSection } from '@/lib/menu';

import { ArrowUpIcon } from '../icons';
import { count } from '@/lib/words';

import { ProductCard } from './ProductCard';
import { useStore } from './StoreProvider';

/*
 * The store's shelves: a tab for each section that stays at the top of the
 * screen and follows the reader down, and each section's products.
 */

function reduced() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function Store({ sections }: { sections: MenuSection[] }) {
  const { words } = useStore();
  const [active, setActive] = useState(sections[0]?.id ?? '');
  const bar = useRef<HTMLDivElement>(null);
  // Once the store's header has scrolled away, the strip offers a way back up.
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const read = () => {
      const el = bar.current;
      if (el) setStuck(el.getBoundingClientRect().top <= 0.5 && window.scrollY > 40);
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    return () => window.removeEventListener('scroll', read);
  }, []);
  const strip = useRef<HTMLDivElement>(null);
  const lockUntil = useRef(0);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      if (Date.now() < lockUntil.current) return;
      const line = (bar.current?.getBoundingClientRect().bottom ?? 0) + 24;
      let current = sections[0]?.id ?? '';
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) current = s.id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = sections[sections.length - 1]?.id ?? current;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [sections]);

  // Keep the current tab in view without moving the page (scrollIntoView
  // would scroll the page too on iOS Safari).
  useEffect(() => {
    const el = strip.current;
    const tab = el?.querySelector<HTMLElement>(`[data-section="${CSS.escape(active)}"]`);
    if (!el || !tab) return;
    el.scrollTo({ left: tab.offsetLeft - (el.clientWidth - tab.offsetWidth) / 2, behavior: reduced() ? 'auto' : 'smooth' });
  }, [active]);

  const goTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActive(id);
    lockUntil.current = Date.now() + 900;
    const offset = (bar.current?.getBoundingClientRect().bottom ?? 0) + 8;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: reduced() ? 'auto' : 'smooth' });
    history.replaceState(null, '', `#${id}`);
  }, []);

  return (
    <div>
      <div
        ref={bar}
        className="bleed sticky top-0 z-30 border-b border-rule bg-paper/92 pt-[var(--safe-top)] backdrop-blur-xl backdrop-saturate-150 lg:top-16 lg:mx-0! lg:px-0! lg:pt-0"
      >
        <nav aria-label={`${words.list} sections`} className="flex items-center">
          <button
            type="button"
            aria-label="Back to the top"
            tabIndex={stuck ? 0 : -1}
            aria-hidden={!stuck}
            onClick={() => window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' })}
            className={`grid shrink-0 place-items-center overflow-hidden rounded-full text-ink transition-[width,margin,opacity] duration-200 active:bg-paper-3 lg:hidden ${stuck ? 'relative z-10 mr-2 size-9 w-9 bg-paper-2 opacity-100' : 'pointer-events-none mr-0 size-9 w-0 opacity-0'}`}
          >
            <ArrowUpIcon width={18} height={18} />
          </button>
          <div ref={strip} className={`no-scrollbar -mr-[var(--gutter-r)] flex min-w-0 flex-1 gap-1 overflow-x-auto pr-[var(--gutter-r)] ${stuck ? '[mask-image:linear-gradient(to_right,transparent,#000_14px)]' : ''}`}>
            {sections.map((s) => {
              const on = s.id === active;
              return (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  data-section={s.id}
                  aria-current={on ? 'true' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(s.id);
                  }}
                  className={`relative shrink-0 whitespace-nowrap px-3 py-3.5 text-[15px] transition-colors duration-150 ${stuck ? '' : 'first:-ml-3'} ${on ? 'font-semibold text-ink' : 'font-medium text-ink-3 hover:text-ink-2'}`}
                >
                  {s.name}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3 bottom-0 h-[2.5px] rounded-full bg-accent transition-opacity duration-150 ${on ? 'opacity-100' : 'opacity-0'}`}
                  />
                </a>
              );
            })}
          </div>
        </nav>
      </div>

      <div id="main-content">
        {sections.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="pt-8 sm:pt-12">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id={`${s.id}-title`} className="font-display text-[21px] font-bold leading-tight tracking-[-0.015em] text-ink sm:text-[24px]">
                {s.name}
              </h2>
              <span className="tabular shrink-0 text-[13px] text-ink-3">{count(s.rows.length, words)}</span>
            </div>
            {s.descriptionHtml ? (
              <div className="prose-zev mt-1.5 max-w-2xl text-[14px]! leading-relaxed!" dangerouslySetInnerHTML={{ __html: s.descriptionHtml }} />
            ) : (
              s.description && <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-ink-2">{s.description}</p>
            )}
            <ul className="mt-2 divide-y divide-rule sm:mt-5 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-9 sm:divide-y-0 lg:grid-cols-3 xl:grid-cols-4">
              {s.rows.map((r) => (
                <li key={r.slug}>
                  <ProductCard row={r} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
