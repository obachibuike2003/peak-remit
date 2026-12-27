import { type Every } from '@/services/types';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const midnight = (time: number) => new Date(time).setHours(0, 0, 0, 0);

/** "Today", "Yesterday", "24 Dec", or "24 Dec 2025" for another year. */
export function dayLabel(at: number, now = Date.now()) {
  const days = Math.round((midnight(now) - midnight(at)) / 86_400_000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  const date = new Date(at);
  const label = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
  return date.getFullYear() === new Date(now).getFullYear()
    ? label
    : `${label} ${date.getFullYear()}`;
}

/** "2:41 PM" */
export function timeLabel(at: number) {
  const date = new Date(at);
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours % 12 || 12}:${minutes} ${hours < 12 ? 'AM' : 'PM'}`;
}

/** "Just now", "25 min ago", "2 h ago", then the day. */
export function ago(at: number) {
  const minutes = Math.floor((Date.now() - at) / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} h ago`;
  return `${dayLabel(at)}, ${timeLabel(at)}`;
}

/** "24 Dec 2026, 2:41 PM", for receipts and statements. */
export function fullDate(at: number) {
  const date = new Date(at);
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}, ${timeLabel(at)}`;
}

/** "24 Dec 2026" */
export function dateLabel(at: number) {
  const date = new Date(at);
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** Midnight today, plus some days. */
export function dayStart(offset = 0, now = Date.now()) {
  const date = new Date(now);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset).getTime();
}

/** Whole days from today until a date. */
export const daysUntil = (at: number) => Math.round((midnight(at) - midnight(Date.now())) / 86_400_000);

/** "20 days to go", "8 months to go", "2 years to go" */
export function timeLeft(until: number) {
  const days = daysUntil(until);
  if (days <= 0) return 'Time is up';
  const [count, unit] =
    days < 60
      ? [days, 'day']
      : days < 700
        ? [Math.round(days / 30.4), 'month']
        : [Math.round(days / 365), 'year'];
  return `${count} ${unit}${count === 1 ? '' : 's'} to go`;
}

/** The last six months, oldest first, ending with this one: ["Jul", ... "Dec"]. */
export const lastMonths = () =>
  Array.from({ length: 6 }, (_, i) => MONTHS[new Date(monthStart(i - 5)).getMonth()] ?? '');

/** First moment of this month, or of an earlier one with a negative offset. */
export function monthStart(offset = 0, now = Date.now()) {
  const date = new Date(now);
  return new Date(date.getFullYear(), date.getMonth() + offset, 1).getTime();
}

/** How much of a stretch of time is over, 0 to 100. */
export const percentPassed = (from: number, until: number) =>
  Math.round(((Date.now() - from) / (until - from)) * 100);

/** First time a repeat runs: tomorrow, next Monday, or the first of next month. */
export function firstRun(every: Every) {
  if (every === 'day') return dayStart(1);
  if (every === 'month') return monthStart(1);
  return dayStart((8 - new Date().getDay()) % 7 || 7);
}

/** The time after `at`. */
export function nextRun(at: number, every: Every) {
  const date = new Date(at);
  const days = every === 'day' ? 1 : every === 'week' ? 7 : 0;
  const months = every === 'month' ? 1 : 0;
  return new Date(
    date.getFullYear(),
    date.getMonth() + months,
    date.getDate() + days,
  ).getTime();
}

export const EVERY = [
  { value: 'day', label: 'Every day' },
  { value: 'week', label: 'Every week' },
  { value: 'month', label: 'Every month' },
] as const satisfies readonly { value: Every; label: string }[];
