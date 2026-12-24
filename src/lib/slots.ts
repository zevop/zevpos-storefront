import { isOpenAt } from './hours';
import type { Branch } from './types';

/*
 * When a pickup order can be ready: every quarter hour the branch is open,
 * from its usual preparation time from now, over the next two days.
 */

const STEP = 15 * 60_000;

export interface Slot {
  /** For the API's due_at. */
  iso: string;
  /** "Today, 13:15", "Tomorrow, 8:00". */
  label: string;
  day: string;
  time: string;
}

function dayKey(at: Date, timeZone: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(at);
}

export function pickupSlots(branch: Branch, now: Date, days = 2): Slot[] {
  if (!branch.hours) return [];
  const tz = branch.time_zone;
  const earliest = now.getTime() + branch.prep_minutes * 60_000;
  const first = Math.ceil(earliest / STEP) * STEP;
  const today = dayKey(now, tz);
  const tomorrow = dayKey(new Date(now.getTime() + 86_400_000), tz);
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: 'numeric', minute: '2-digit', hourCycle: 'h23' });
  const weekday = new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'long' });
  const out: Slot[] = [];
  for (let t = first; t < now.getTime() + days * 86_400_000; t += STEP) {
    const at = new Date(t);
    if (!isOpenAt(branch.hours, at, tz)) continue;
    const key = dayKey(at, tz);
    const day = key === today ? 'Today' : key === tomorrow ? 'Tomorrow' : weekday.format(at);
    const clock = time.format(at).replace(/^0/, '');
    out.push({ iso: at.toISOString(), label: `${day}, ${clock}`, day, time: clock });
  }
  return out;
}

/** Whether "as soon as possible" can be offered: open now, and still open once it's ready. */
export function canOrderNow(branch: Branch, now: Date): boolean {
  if (!branch.hours) return true;
  const ready = new Date(now.getTime() + branch.prep_minutes * 60_000);
  return isOpenAt(branch.hours, now, branch.time_zone) && isOpenAt(branch.hours, ready, branch.time_zone);
}
