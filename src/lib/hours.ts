import type { OpenStretch, WeekHours, Weekday } from './types';

/*
 * Opening hours on the branch's own clock, the way ZevPOS reads them: a
 * stretch whose closing time is earlier than its opening runs past midnight
 * (Friday 18:00–02:00 is still open at 01:30 on Saturday).
 */

export const WEEKDAYS: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export const DAY_NAMES: Record<Weekday, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};

export function minutesOf(time: string): number {
  const [h = '0', m = '0'] = time.split(':');
  return Number(h) * 60 + Number(m);
}

/** "08:00" → "8:00". */
export function timeLabel(time: string): string {
  const [h = '0', m = '00'] = time.split(':');
  return `${Number(h)}:${m}`;
}

function span(s: OpenStretch): [number, number] {
  const a = minutesOf(s.opens);
  const b = minutesOf(s.closes);
  return [a, b <= a ? b + 1440 : b];
}

export function stretchLabel(s: OpenStretch): string {
  if (s.opens === s.closes) return 'Open all day';
  return `${timeLabel(s.opens)} – ${timeLabel(s.closes)}`;
}

export function dayLabel(stretches: OpenStretch[]): string {
  return stretches.length ? stretches.map(stretchLabel).join(', ') : 'Closed';
}

/** The weekday and minute of the day at the branch. */
export function clockAt(at: Date, timeZone: string): { day: Weekday; minute: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const day = get('weekday').toLowerCase().slice(0, 3) as Weekday;
  return {
    day: WEEKDAYS.includes(day) ? day : 'mon',
    minute: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

export interface OpenState {
  open: boolean;
  /** "Open · until 21:30", "Closed · opens tomorrow at 8:00". */
  headline: string;
  /** Just the second half: "until 21:30", "opens at 18:00". */
  detail: string | null;
}

/**
 * Whether the branch is open now and when that changes, read over the next
 * week. Back-to-back stretches (23:00–00:00 then 00:00–03:00) count as one.
 */
export function openState(hours: WeekHours, at: Date, timeZone: string): OpenState {
  const { day, minute } = clockAt(at, timeZone);
  const today = WEEKDAYS.indexOf(day);
  const runs: Array<[number, number]> = [];
  for (let d = -1; d <= 7; d++) {
    const weekday = WEEKDAYS[(today + d + 7) % 7] as Weekday;
    for (const s of hours[weekday] ?? []) {
      const [a, b] = span(s);
      runs.push([d * 1440 + a, d * 1440 + b]);
    }
  }
  runs.sort((x, y) => x[0] - y[0]);
  const merged: Array<[number, number]> = [];
  for (const run of runs) {
    const last = merged[merged.length - 1];
    if (last && run[0] <= last[1]) last[1] = Math.max(last[1], run[1]);
    else merged.push([...run]);
  }

  const now = merged.find(([a, b]) => minute >= a && minute < b);
  if (now) {
    const closes = now[1];
    if (closes - minute > 2 * 1440) {
      return { open: true, headline: 'Open now', detail: null };
    }
    const detail = `until ${clockLabel(closes)}`;
    return { open: true, headline: `Open · ${detail}`, detail };
  }
  const next = merged.find(([a]) => a > minute);
  if (!next) return { open: false, headline: 'Closed', detail: null };
  const days = Math.floor(next[0] / 1440);
  const at_ = clockLabel(next[0]);
  const when =
    days === 0
      ? `opens at ${at_}`
      : days === 1
        ? `opens tomorrow at ${at_}`
        : `opens ${DAY_NAMES[WEEKDAYS[(today + days) % 7] as Weekday]} at ${at_}`;
  return { open: false, headline: `Closed · ${when}`, detail: when };
}

function clockLabel(weekMinute: number): string {
  const m = ((weekMinute % 1440) + 1440) % 1440;
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}

/** Days that share hours, run together: Mon – Thu, Fri, Sat, Sun. */
export function hoursRuns(hours: WeekHours): Array<{ days: Weekday[]; label: string }> {
  const out: Array<{ days: Weekday[]; label: string }> = [];
  for (const day of WEEKDAYS) {
    const label = dayLabel(hours[day] ?? []);
    const last = out[out.length - 1];
    if (last && last.label === label) last.days.push(day);
    else out.push({ days: [day], label });
  }
  return out;
}

export function hasHours(hours: WeekHours | null): hours is WeekHours {
  return !!hours && WEEKDAYS.some((d) => (hours[d] ?? []).length > 0);
}

/** Whether the branch is open at a moment. */
export function isOpenAt(hours: WeekHours, at: Date, timeZone: string): boolean {
  return openState(hours, at, timeZone).open;
}
