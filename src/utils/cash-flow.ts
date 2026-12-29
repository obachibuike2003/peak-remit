import { type BudgetId, type ServiceId, type Transaction } from '@/services/types';

import { type Kobo } from './money';

export type SpendingId = ServiceId | 'transfers';

export interface CashFlow {
  moneyIn: Kobo;
  /** Everything that left the main balance, with fees. */
  moneyOut: Kobo;
  /** Money out without savings and USDT, because that money is still yours. */
  spent: Kobo;
  /** Spending by service, biggest first. Transfers to people are under "transfers". */
  spending: { id: SpendingId; amount: Kobo }[];
}

const STILL_YOURS: ServiceId[] = ['savings', 'locked-savings', 'spend-save', 'usdt'];

/** Failed and reversed payments did not move money, so they are left out. */
export function cashFlow(transactions: Transaction[]): CashFlow {
  let moneyIn = 0;
  let moneyOut = 0;
  let spent = 0;
  const byService = new Map<SpendingId, Kobo>();
  for (const { amount, status, service, fee = 0 } of transactions) {
    if (status === 'failed' || status === 'reversed') continue;
    if (amount > 0) {
      // Money on its way in has not arrived yet.
      if (status === 'successful') moneyIn += amount;
      continue;
    }
    const total = fee - amount;
    moneyOut += total;
    if (service && STILL_YOURS.includes(service)) continue;
    const id = service ?? 'transfers';
    spent += total;
    byService.set(id, (byService.get(id) ?? 0) + total);
  }
  const spending = [...byService]
    .map(([id, amount]) => ({ id, amount }))
    .sort((a, b) => b.amount - a.amount);
  return { moneyIn, moneyOut, spent, spending };
}

/** What each budget covers. */
export const BUDGETS: { id: BudgetId; label: string; art: SpendingArt; covers: SpendingId[] }[] = [
  { id: 'transfers', label: 'Transfers', art: 'money-out', covers: ['transfers'] },
  { id: 'phone', label: 'Airtime and data', art: 'airtime', covers: ['airtime', 'data'] },
  { id: 'home', label: 'Light and TV', art: 'electricity', covers: ['electricity', 'tv'] },
  { id: 'travel', label: 'Flights', art: 'flights', covers: ['flights'] },
  { id: 'education', label: 'Education', art: 'education', covers: ['education'] },
  { id: 'ajo', label: 'Ajo', art: 'ajo', covers: ['ajo'] },
  { id: 'stocks', label: 'Stocks', art: 'stocks', covers: ['stocks'] },
  { id: 'international', label: "Int'l payment", art: 'international', covers: ['international'] },
  { id: 'shopping', label: 'Pay on delivery', art: 'escrow', covers: ['escrow'] },
  { id: 'betting', label: 'Betting', art: 'betting', covers: ['betting'] },
];

type SpendingArt = ServiceId | 'money-out';

export const spentOn = (flow: CashFlow, covers: SpendingId[]) =>
  flow.spending.filter((s) => covers.includes(s.id)).reduce((sum, s) => sum + s.amount, 0);
