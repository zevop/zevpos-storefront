'use client';

import { clockAt, DAY_NAMES, dayLabel, WEEKDAYS } from '@/lib/hours';
import type { WeekHours } from '@/lib/types';

import { useNow } from './useNow';

/** The week's hours, today marked once the visitor's clock is known. */
export function HoursList({ hours, timeZone }: { hours: WeekHours; timeZone: string }) {
  const now = useNow();
  const today = now ? clockAt(now, timeZone).day : null;
  return (
    <dl className="text-[15px]">
      {WEEKDAYS.map((day) => {
        const isToday = day === today;
        const label = dayLabel(hours[day] ?? []);
        return (
          <div
            key={day}
            className={`flex items-baseline justify-between gap-4 py-1.5 ${isToday ? 'font-semibold text-ink' : 'text-ink-2'}`}
          >
            <dt className="flex items-center gap-2">
              {DAY_NAMES[day]}
              {isToday && (
                <span className="rounded-full bg-paper-2 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-ink-2">
                  Today
                </span>
              )}
            </dt>
            <dd className={`tabular text-right ${label === 'Closed' && !isToday ? 'text-ink-3' : ''}`}>{label}</dd>
          </div>
        );
      })}
    </dl>
  );
}
