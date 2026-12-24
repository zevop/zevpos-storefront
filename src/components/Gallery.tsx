'use client';

import { useRef, useState } from 'react';

import type { Picture as PictureData } from '@/lib/types';

import { ChevronLeftIcon, ChevronRightIcon } from './icons';
import { Picture } from './Picture';

/** An item's pictures: swipe on a phone, arrows or dots elsewhere. */
export function Gallery({ pictures, name }: { pictures: PictureData[]; name: string }) {
  const strip = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const many = pictures.length > 1;

  const go = (i: number) => {
    const el = strip.current;
    if (!el) return;
    const next = Math.max(0, Math.min(pictures.length - 1, i));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: next * el.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className="group relative" role={many ? 'region' : undefined} aria-roledescription={many ? 'carousel' : undefined} aria-label={many ? `Pictures of ${name}` : undefined}>
      <div
        ref={strip}
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndex(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(index + 1);
          if (e.key === 'ArrowLeft') go(index - 1);
        }}
        tabIndex={many ? 0 : undefined}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain bg-paper-2 sm:rounded-3xl"
      >
        {pictures.map((p, i) => (
          <div
            key={p.url}
            className="aspect-[4/3] w-full shrink-0 snap-center snap-always sm:aspect-square"
            aria-label={many ? `${i + 1} of ${pictures.length}` : undefined}
            role={many ? 'group' : undefined}
          >
            <Picture
              picture={p}
              alt={i === 0 ? name : `${name}, picture ${i + 1}`}
              sizes="(min-width: 1024px) 600px, 100vw"
              eager={i === 0}
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>

      {many && (
        <>
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5" aria-hidden="true">
            {pictures.map((p, i) => (
              <span
                key={p.url}
                className={`h-1.5 rounded-full bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.15)] transition-all duration-200 ${i === index ? 'w-4 opacity-100' : 'w-1.5 opacity-60'}`}
              />
            ))}
          </div>
          <p className="sr-only" aria-live="polite">
            Picture {index + 1} of {pictures.length}
          </p>
          {[
            { dir: -1, label: 'Previous picture', Icon: ChevronLeftIcon, side: 'left-3', hide: index === 0 },
            { dir: 1, label: 'Next picture', Icon: ChevronRightIcon, side: 'right-3', hide: index === pictures.length - 1 },
          ].map(({ dir, label, Icon, side, hide }) => (
            <button
              key={label}
              type="button"
              onClick={() => go(index + dir)}
              aria-label={label}
              disabled={hide}
              className={`absolute top-1/2 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-paper/90 text-ink shadow-sm backdrop-blur transition-opacity duration-150 disabled:opacity-0! sm:grid sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 ${side}`}
            >
              <Icon width={18} height={18} />
            </button>
          ))}
        </>
      )}
    </div>
  );
}
