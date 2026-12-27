import { dayStart, monthStart } from './date';

export type Period = 'today' | 'week' | 'month';

export const PERIODS = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
] as const satisfies readonly { value: Period; label: string }[];

interface Slot {
  label: string;
  from: number;
  until: number;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = ['12 AM', '6 AM', '12 PM', '6 PM'];

/** Bars for a chart: 4 parts of today, 7 days from Monday, or up to 5 parts of this month. */
export function periodSlots(period: Period): Slot[] {
  if (period === 'today') {
    const start = dayStart();
    return HOURS.map((label, i) => ({
      label,
      from: start + i * 6 * 3_600_000,
      until: i === 3 ? dayStart(1) : start + (i + 1) * 6 * 3_600_000,
    }));
  }
  if (period === 'week') {
    const monday = -((new Date().getDay() + 6) % 7);
    return DAYS.map((label, i) => ({
      label,
      from: dayStart(monday + i),
      until: dayStart(monday + i + 1),
    }));
  }
  const first = new Date(monthStart());
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const day = (n: number) => new Date(first.getFullYear(), first.getMonth(), n).getTime();
  return [1, 8, 15, 22, 29]
    .filter((start) => start <= last)
    .map((start) => {
      const end = Math.min(start + 6, last);
      return {
        label: start === end ? String(start) : `${start}-${end}`,
        from: day(start),
        until: day(end + 1),
      };
    });
}
