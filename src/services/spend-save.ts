/** Spend and save: a small part of each payment moves to a pot. Each account has its own pot. */
import { type Kobo } from '@/utils/money';

import { newReference, records, reply } from './records';
import { type ServiceId, type SpendSave, type Transaction } from './types';

export const RATES = [1, 2, 5, 10] as const;

/** The part of a payment that is saved, in whole kobo. */
export const cutOf = (amount: Kobo, percent: number): Kobo => Math.floor((amount * percent) / 100);

/** Not spending: this money still belongs to the person, or is already being saved. */
const NOT_SPENDING: ServiceId[] = ['savings', 'locked-savings', 'spend-save', 'ajo', 'stocks', 'usdt'];

/**
 * Called after a payment is in the history. Saves nothing when it is off, when the payment did not
 * succeed, or when the balance left is too low.
 */
export function saveFrom(paid: Transaction) {
  const { on, percent, saved } = records.spendSave;
  if (!on || paid.status !== 'successful' || paid.amount >= 0) return;
  if (paid.service && NOT_SPENDING.includes(paid.service)) return;
  const cut = cutOf(-paid.amount, percent);
  if (cut <= 0 || cut > records.balance) return;

  const at = paid.at + 1;
  records.balance -= cut;
  records.spendSave = { on, percent, saved: saved + cut };
  records.transactions = [
    {
      id: `v${at}`,
      title: 'Spend and save',
      detail: `${percent}% of ${paid.title}`,
      amount: -cut,
      at,
      reference: newReference(at),
      status: 'successful',
      service: 'spend-save',
    },
    ...records.transactions,
  ];
  paid.saved = cut;
}

export const spendSave = {
  get: (): Promise<SpendSave> => reply(records.spendSave),
  async turnOn(percent: number) {
    await reply(null, 500);
    records.spendSave = { ...records.spendSave, on: true, percent };
  },
  /** The money already saved stays in the pot. */
  async turnOff() {
    await reply(null, 500);
    records.spendSave = { ...records.spendSave, on: false };
  },
};
