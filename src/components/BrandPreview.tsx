'use client';

import { useEffect, useState } from 'react';

import { brandVars, HEX } from '@/lib/brand';

import { CloseIcon } from './icons';

/*
 * A panel for trying the site in other colours and corners: for demos and
 * for working on the site. It appears only with BRAND_PREVIEW=1, changes
 * nothing for anyone else, and is forgotten when reset.
 */

const SWATCHES = [
  { name: 'Violet', hex: '#7B2BBE' },
  { name: 'Tomato', hex: '#E4572E' },
  { name: 'Forest', hex: '#2F7D4F' },
  { name: 'Ocean', hex: '#1F6FB2' },
  { name: 'Rose', hex: '#D6336C' },
  { name: 'Teal', hex: '#0F8B8D' },
  { name: 'Amber', hex: '#E0A100' },
  { name: 'Charcoal', hex: '#2B2B2B' },
];

const KEY = 'zevpos:brand-preview';

type Preview = { colour: string | null; roundness: number };

function apply(p: Preview) {
  const root = document.documentElement;
  if (p.colour) {
    for (const [k, v] of Object.entries(brandVars(p.colour, null, p.roundness))) root.style.setProperty(k, v);
  } else {
    for (const k of ['--brand', '--brand-soft', '--brand-deep', '--accent-light', '--accent-dark', '--on-accent-light', '--on-accent-dark']) {
      root.style.removeProperty(k);
    }
    root.style.setProperty('--roundness', String(p.roundness));
  }
}

export function BrandPreview() {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<Preview>({ colour: null, roundness: 1 });
  const [typed, setTyped] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Preview | null;
      if (saved) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPreview(saved);
        apply(saved);
      }
    } catch {
      // Nothing saved.
    }
  }, []);

  const set = (next: Preview) => {
    setPreview(next);
    apply(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const reset = () => {
    set({ colour: null, roundness: 1 });
    localStorage.removeItem(KEY);
    setTyped('');
  };

  return (
    <div className="fixed bottom-[calc(5.75rem+var(--safe-bottom))] right-[var(--gutter-r)] z-50 lg:bottom-6 lg:right-6">
      {open ? (
        <div className="w-[min(20rem,calc(100vw-2.5rem))] rounded-3xl border border-rule bg-card p-5 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.35)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[15px] font-bold text-ink">Try another look</p>
              <p className="mt-0.5 text-[13px] text-ink-3">Only you see this. Set it for real in storefront.config.ts.</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="-mr-1 -mt-1 grid size-8 place-items-center rounded-full text-ink-3 hover:text-ink">
              <CloseIcon width={18} height={18} />
            </button>
          </div>

          <p className="mt-4 text-[13px] font-semibold text-ink-2">Colour</p>
          <div className="mt-2 grid grid-cols-8 gap-1.5">
            {SWATCHES.map((s) => (
              <button
                key={s.hex}
                type="button"
                onClick={() => set({ ...preview, colour: s.hex })}
                aria-label={s.name}
                aria-pressed={preview.colour === s.hex}
                title={s.name}
                className={`aspect-square rounded-full ring-offset-2 ring-offset-card transition-shadow ${preview.colour === s.hex ? 'ring-2 ring-ink' : ''}`}
                style={{ background: s.hex }}
              />
            ))}
          </div>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const hex = typed.trim().startsWith('#') ? typed.trim() : `#${typed.trim()}`;
              if (HEX.test(hex)) set({ ...preview, colour: hex });
            }}
          >
            <label className="relative flex-1">
              <span className="sr-only">Your own colour</span>
              <input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder="#E4572E"
                spellCheck={false}
                autoCapitalize="off"
                className="h-10 w-full rounded-xl border border-rule bg-paper pl-9 pr-3 font-mono uppercase placeholder:normal-case placeholder:text-ink-3 focus:border-ink-3 focus:outline-none"
              />
              <span className="absolute left-3 top-1/2 size-4 -translate-y-1/2 rounded-full border border-rule" style={{ background: HEX.test(typed.startsWith('#') ? typed : `#${typed}`) ? (typed.startsWith('#') ? typed : `#${typed}`) : 'transparent' }} />
            </label>
            <button type="submit" className="h-10 rounded-xl bg-ink px-3.5 text-[14px] font-semibold text-paper">
              Use
            </button>
          </form>

          <label className="mt-5 block">
            <span className="flex justify-between text-[13px] font-semibold text-ink-2">
              Corners <span className="tabular font-normal text-ink-3">{preview.roundness.toFixed(1)}</span>
            </span>
            <input
              type="range"
              min={0}
              max={2}
              step={0.25}
              value={preview.roundness}
              onChange={(e) => set({ ...preview, roundness: Number(e.target.value) })}
              className="mt-2 w-full accent-[var(--accent)]"
            />
          </label>

          <button type="button" onClick={reset} className="mt-4 text-[13px] font-semibold text-accent">
            Back to the business’s own
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Try colours"
          className="flex h-11 items-center gap-2 rounded-full border border-rule bg-card p-2 text-[13px] font-semibold text-ink shadow-[0_6px_20px_-6px_rgba(0,0,0,0.25)] lg:h-10 lg:pr-4"
        >
          <span className="size-7 rounded-full bg-[conic-gradient(#E4572E,#E0A100,#2F7D4F,#0F8B8D,#1F6FB2,#7B2BBE,#D6336C,#E4572E)] lg:size-6" />
          <span className="hidden lg:inline">Try colours</span>
        </button>
      )}
    </div>
  );
}
