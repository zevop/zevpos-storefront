import type { ReactNode } from 'react';

/*
 * What a page shows when there's nothing to show, something's missing or
 * something went wrong: a small drawing, a short title, one short line and
 * what to do next. Drawn in the page's greys, so the brand colour stays on
 * the button that matters.
 */

export type Art = 'lost' | 'trouble' | 'bag' | 'receipt' | 'search' | 'menu' | 'closed';

export function EmptyState({
  art,
  title,
  children,
  actions,
  as: Heading = 'h1',
  className = '',
}: {
  art: Art;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
  as?: 'h1' | 'h2';
  className?: string;
}) {
  return (
    <div className={`mx-auto flex max-w-sm flex-col items-center text-center ${className}`}>
      <Drawing art={art} />
      <Heading className="mt-6 font-display text-[22px] font-extrabold leading-tight tracking-[-0.02em] text-ink sm:text-[24px]">
        {title}
      </Heading>
      {children && <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{children}</p>}
      {actions && <div className="mt-7 flex flex-wrap items-center justify-center gap-3">{actions}</div>}
    </div>
  );
}

/** The main action: the brand's colour. */
export const primaryAction =
  'inline-flex h-12 items-center gap-2 rounded-2xl bg-accent px-6 text-[15px] font-semibold text-on-accent transition-opacity hover:opacity-90';
/** Any other: quiet. */
export const secondaryAction =
  'inline-flex h-12 items-center gap-2 rounded-2xl border border-rule bg-card px-5 text-[15px] font-semibold text-ink transition-colors hover:border-ink-3';

const line = { fill: 'none', stroke: 'var(--ink-3)', strokeWidth: 2.25, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const fill = { fill: 'var(--card)', stroke: 'var(--ink-3)', strokeWidth: 2.25, strokeLinejoin: 'round' } as const;
const soft = { fill: 'var(--paper-3)' } as const;

function Drawing({ art }: { art: Art }) {
  return (
    <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true" className="shrink-0">
      <circle cx="60" cy="60" r="56" fill="var(--paper-2)" />
      {ART[art]}
    </svg>
  );
}

const ART: Record<Art, ReactNode> = {
  // A signpost pointing two ways: not here.
  lost: (
    <>
      <ellipse cx="60" cy="96" rx="24" ry="4" {...soft} />
      <path d="M60 96V30" {...line} />
      <path d="M38 36h34l8 7-8 7H38z" {...fill} />
      <path d="M82 58H48l-8 7 8 7h34z" {...fill} />
      <path d="M46 43h18M56 65h18" {...line} strokeWidth={2} />
    </>
  ),
  // A plug pulled from its socket: can't reach it.
  trouble: (
    <>
      <rect x="62" y="40" width="30" height="40" rx="8" {...fill} />
      <path d="M72 54v6M82 54v6" {...line} />
      <path d="M26 60h10" {...line} />
      <rect x="36" y="49" width="16" height="22" rx="5" {...fill} />
      <path d="M52 55h5M52 65h5" {...line} />
      <path d="M58 30l3 6M66 28l-1 7M74 32l-4 5" {...line} strokeWidth={2} />
    </>
  ),
  // An empty bag.
  bag: (
    <>
      <path d="M36 46h48l-3 42a5 5 0 0 1-5 4.6H44a5 5 0 0 1-5-4.6z" {...fill} />
      <path d="M48 52v-8a12 12 0 0 1 24 0v8" {...line} />
      <path d="M50 72h20" {...line} strokeDasharray="1 6" />
    </>
  ),
  // A receipt with nothing on it yet.
  receipt: (
    <>
      <path d="M40 28h40v62l-5-3.5-5 3.5-5-3.5-5 3.5-5-3.5-5 3.5-5-3.5-5 3.5z" {...fill} />
      <path d="M49 44h22M49 54h22M49 64h12" {...line} strokeDasharray="1 6" />
    </>
  ),
  // Looking, and nothing turned up.
  search: (
    <>
      <rect x="30" y="34" width="44" height="52" rx="8" {...fill} />
      <path d="M40 48h24M40 58h16M40 68h20" {...line} strokeDasharray="1 6" />
      <circle cx="74" cy="70" r="13" {...fill} />
      <path d="M83.5 79.5 92 88" {...line} strokeWidth={3} />
    </>
  ),
  // A menu card with no lines on it.
  menu: (
    <>
      <path d="M36 30h48v60H36z" {...fill} />
      <path d="M60 30v60" {...line} strokeDasharray="2 4" />
      <path d="M43 44h11M66 44h11M43 54h8M66 54h8" {...line} strokeDasharray="1 6" />
    </>
  ),
  // A shopfront with its shutter down.
  closed: (
    <>
      <path d="M32 50v40h56V50" {...fill} />
      <path d="M28 50l6-18h52l6 18z" {...fill} />
      <path d="M28 50c0 5 4 8 8 8s8-3 8-8c0 5 4 8 8 8s8-3 8-8c0 5 4 8 8 8s8-3 8-8c0 5 4 8 8 8s8-3 8-8c0 5 4 8 8 8s8-3 8-8" {...fill} />
      <path d="M44 66h32v24H44z" {...fill} />
      <path d="M44 72h32M44 78h32M44 84h32" {...line} strokeWidth={1.75} />
    </>
  ),
};
