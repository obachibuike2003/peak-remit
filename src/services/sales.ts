/**
 * The vendor's side of Pay on delivery, for the business account. We hold the buyer's money until
 * the buyer says the goods came. Nothing is ever paid out on its own, and there is no fee.
 */
import { formatNaira } from '@/utils/money';

import { UserError } from './errors';
import { newReference, notify, openAccount, records, reply } from './records';
import { type EscrowStatus, type Sale } from './types';

/** Moves an order on, only from the steps where that makes sense. So money never moves twice. */
function move(id: string, from: EscrowStatus[], to: EscrowStatus, reason?: string): Sale {
  const found = records.sales.find((s) => s.id === id);
  if (!found) throw new UserError('We could not find this order.');
  if (!from.includes(found.status)) {
    throw new UserError('This order has already changed. Go back and open it again.');
  }
  const next: Sale = {
    ...found,
    status: to,
    reason: reason ?? found.reason,
    times: { ...found.times, [to]: Date.now() },
  };
  records.sales = records.sales.map((s) => (s.id === id ? next : s));
  return next;
}

/** Puts the buyer's money in the business account, whichever account is open. */
function payIn({ item, buyer, amount }: Sale) {
  const open = records.account.kind;
  openAccount('business');
  const at = Date.now();
  records.balance += amount;
  records.transactions = [
    {
      id: `s${at}`,
      title: 'Pay on delivery',
      detail: `${item}, ${buyer}`,
      amount,
      at,
      reference: newReference(at),
      service: 'escrow',
      status: 'successful',
    },
    ...records.transactions,
  ];
  openAccount(open);
}

export const sales = {
  /** Orders from buyers, newest first. */
  getAll: (): Promise<Sale[]> => reply(records.sales),
  async get(id: string): Promise<Sale> {
    await reply(null, 300);
    const found = records.sales.find((s) => s.id === id);
    if (!found) throw new Error('Order not found');
    return found;
  },

  /** The vendor says the goods have left. */
  async send(id: string) {
    await reply(null, 700);
    move(id, ['paid'], 'sent');
  },
  /** The vendor cannot send the goods, or agrees with the buyer. The buyer gets the money back. */
  async giveBack(id: string) {
    await reply(null, 900);
    move(id, ['paid', 'problem'], 'refunded');
  },

  /** Demo only: acts out the buyer saying the goods came. */
  async buyerConfirms(id: string) {
    await reply(null, 700);
    const sale = move(id, ['sent', 'problem'], 'released');
    payIn(sale);
    notify('sale', 'You have been paid', `${formatNaira(sale.amount)} for ${sale.item}.`);
  },
};
