/**
 * Pay on delivery. The buyer's money leaves their account and we hold it. The vendor gets it only
 * when the buyer says the goods came. Going live needs a licensed partner to hold the money.
 */
import { formatNaira } from '@/utils/money';

import { UserError } from './errors';
import { inAccountOf, notify, records, reply } from './records';
import { type Escrow, type EscrowStatus } from './types';

/** We still have the money. */
export const isHeld = ({ status }: Pick<Escrow, 'status'>) =>
  status === 'paid' || status === 'sent' || status === 'problem';

/** Moves an order on, only from the steps where that makes sense. So money never moves twice. */
function move(id: string, from: EscrowStatus[], to: EscrowStatus, reason?: string): Escrow {
  const found = records.escrows.find((e) => e.id === id);
  if (!found) throw new UserError('We could not find this order.');
  if (!from.includes(found.status)) {
    throw new UserError('This order has already changed. Go back and open it again.');
  }
  const next: Escrow = {
    ...found,
    status: to,
    reason: reason ?? found.reason,
    times: { ...found.times, [to]: Date.now() },
  };
  records.escrows = records.escrows.map((e) => (e.id === id ? next : e));
  return next;
}

/** Puts the money back in the account that paid, and marks that payment as reversed. */
function giveBack({ transactionId, amount, item }: Escrow) {
  inAccountOf(transactionId, () => {
    records.balance += amount;
    records.transactions = records.transactions.map((t) =>
      t.id === transactionId ? { ...t, status: 'reversed' } : t,
    );
  });
  notify('escrow', 'Your money is back', `${formatNaira(amount)} for ${item}.`);
}

export const escrow = {
  /** Orders paid from the open account, newest first. */
  getAll: (): Promise<Escrow[]> =>
    reply(
      records.escrows.filter((e) => records.transactions.some((t) => t.id === e.transactionId)),
    ),
  async get(id: string): Promise<Escrow> {
    await reply(null, 300);
    const found = records.escrows.find((e) => e.id === id);
    if (!found) throw new Error('Order not found');
    return found;
  },

  /** The goods came, so the vendor gets the money. This cannot be undone. */
  async release(id: string) {
    await reply(null, 900);
    if (records.profile.frozen) {
      throw new UserError('Your account is frozen. Open Profile, then Security, to unfreeze it.');
    }
    const { vendor, amount, item } = move(id, ['paid', 'sent', 'problem'], 'released');
    notify('escrow', `${vendor.name} has been paid`, `${formatNaira(amount)} for ${item}.`);
  },
  /** Only before the vendor sends the goods. */
  async cancel(id: string) {
    await reply(null, 900);
    giveBack(move(id, ['paid'], 'refunded'));
  },
  /** Keeps the money held until our team decides. */
  async report(id: string, reason: string) {
    await reply(null, 700);
    move(id, ['sent'], 'problem', reason);
  },

  /** Demo only: acts out the vendor sending the goods. */
  async vendorSends(id: string) {
    await reply(null, 700);
    const { vendor, item } = move(id, ['paid'], 'sent');
    notify('escrow', 'Your goods are on the way', `${item}, from ${vendor.name}.`);
  },
  /** Demo only: acts out our team agreeing with the buyer. */
  async teamRefunds(id: string) {
    await reply(null, 700);
    giveBack(move(id, ['problem'], 'refunded'));
  },
};
