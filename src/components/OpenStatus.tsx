'use client';

import { hasHours, openState } from '@/lib/hours';
import type { WeekHours } from '@/lib/types';

import { useNow } from './useNow';

/** "● Open · until 21:30", worked out on the visitor's own clock. */
export function OpenStatus({
  hours,
  timeZone,
  className = '',
}: {
  hours: WeekHours | null;
  timeZone: string;
  className?: string;
}) {
  const now = useNow();
  if (!hasHours(hours)) return null;
  if (!now) {
    // Same height while it's worked out, so nothing jumps.
    return (
      <span className={`inline-flex items-center gap-2 ${className}`} aria-hidden="true">
        <span className="size-2 rounded-full bg-paper-3" />
        <span className="h-[1em] w-32 rounded bg-paper-2" />
      </span>
    );
  }
  const state = openState(hours, now, timeZone);
  const [lead, ...rest] = state.headline.split(' · ');
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span
        aria-hidden="true"
        className={`size-2 shrink-0 rounded-full ${state.open ? 'bg-open shadow-[0_0_0_3px_color-mix(in_srgb,var(--open)_18%,transparent)]' : 'bg-ink-3'}`}
      />
      <span>
        <span className={`font-medium ${state.open ? 'text-open' : 'text-ink'}`}>{lead}</span>
        {rest.length > 0 && <span className="text-ink-2"> · {rest.join(' · ')}</span>}
      </span>
    </span>
  );
}
