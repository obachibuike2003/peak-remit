/** Payments that repeat. Fake, so nothing runs by itself. `runNow` acts out one turn. */
import { firstRun, nextRun } from '@/utils/date';
import { newId } from '@/utils/id';

import { bank } from './bank';
import { UserError } from './errors';
import { records, reply } from './records';
import { type AutoPayment, type Every, type Order, type Transaction } from './types';

const find = (id: string) => records.autoPayments.find((a) => a.id === id);

const change = (id: string, next: Partial<AutoPayment>) => {
  records.autoPayments = records.autoPayments.map((a) => (a.id === id ? { ...a, ...next } : a));
};

export const autopay = {
  /** Soonest first, paused ones last. */
  getAll: (): Promise<AutoPayment[]> =>
    reply(
      [...records.autoPayments].sort(
        (a, b) => Number(a.paused) - Number(b.paused) || a.nextAt - b.nextAt,
      ),
    ),
  async get(id: string): Promise<AutoPayment> {
    await reply(null, 300);
    const found = find(id);
    if (!found) throw new Error('Auto payment not found');
    return found;
  },

  /** `requestId` stops a double tap from making two. */
  async create(requestId: string, order: Order, every: Every): Promise<AutoPayment> {
    await reply(null, 900);
    const earlier = find(requestId);
    if (earlier) return earlier;
    const made: AutoPayment = {
      id: requestId,
      order,
      every,
      nextAt: firstRun(every),
      paused: false,
      paidIds: [],
    };
    records.autoPayments = [made, ...records.autoPayments];
    return made;
  },

  /** Days missed while paused are skipped, not paid later. */
  async setPaused(id: string, paused: boolean) {
    await reply(null, 400);
    const found = find(id);
    if (!found) return;
    change(id, { paused, nextAt: paused ? found.nextAt : firstRun(found.every) });
  },

  async remove(id: string) {
    await reply(null, 400);
    records.autoPayments = records.autoPayments.filter((a) => a.id !== id);
  },

  /** Demo only: does the next payment now instead of on its date. */
  async runNow(id: string): Promise<Transaction> {
    const found = find(id);
    if (!found) throw new UserError('This auto payment was deleted.');
    const paid = await bank.pay({
      order: found.order,
      requestId: newId(),
      outcome: 'successful',
    });
    change(id, { paidIds: [paid.id, ...found.paidIds], nextAt: nextRun(found.nextAt, found.every) });
    return paid;
  },
};
