/**
 * The only door between screens and data. Everything here is fake.
 * To go live, replace the function bodies with real API calls and keep the signatures.
 */
import { dayStart } from '@/utils/date';
import { formatNaira, type Kobo } from '@/utils/money';

import { HOME_BANK } from './banks';
import { UserError } from './errors';
import { madeUpName, newReference, openAccount, records, reply } from './records';
import { rewardsReady } from './rewards-rules';
import { addCard } from './cards-rules';
import { saveFrom } from './spend-save';
import { levelOf } from './tiers';
import {
  type Account,
  type AccountKind,
  type BudgetId,
  type BudgetLimits,
  type Party,
  type Transaction,
  type OrderRequest,
  type TransferRequest,
} from './types';

const same = (a: Party, b: Party) => a.account === b.account && a.bank === b.bank;

/** Transfer fee. Free to another Peak Remit account. */
export function feeFor(bank: string, amount: Kobo): Kobo {
  if (bank === HOME_BANK) return 0;
  if (amount <= 5_000_00) return 10_00;
  return amount <= 50_000_00 ? 25_00 : 50_00;
}

const SAVED = ['savings', 'locked-savings', 'spend-save'];

/** Money sent today, without money moved to the person's own savings. */
export const sentToday = (): Kobo =>
  records.transactions
    .filter(
      (t) =>
        t.amount < 0 &&
        t.at >= dayStart() &&
        (t.status === 'successful' || t.status === 'pending') &&
        !SAVED.includes(t.service ?? ''),
    )
    .reduce((sum, t) => sum - t.amount, 0);

/** The rules for every payment out: the account is not frozen, and the daily limit is kept. */
function checkCanSend(amount: Kobo, service?: string) {
  const { kind } = records.account;
  const { frozen } = records.profile;
  const { tier } = kind === 'business' ? records.business : records.profile;
  if (frozen) {
    throw new UserError('Your account is frozen. Open Profile, then Security, to unfreeze it.');
  }
  if (service && SAVED.includes(service)) return;
  const left = levelOf(kind, tier).dayLimit - sentToday();
  if (amount > left) {
    throw new UserError(
      `You can send ${formatNaira(Math.max(0, left), { trimZeros: true })} more today. Upgrade your account in Profile to send more.`,
    );
  }
}

export const bank = {
  /** Asked before the review page, so a problem shows early. */
  async canSend(amount: Kobo, service?: string) {
    await reply(null, 150);
    checkCanSend(amount, service);
  },
  getAccount: (): Promise<Account> => 
    reply({ ...records.account, balance: records.balance }),
  /** Personal or business. Each has its own balance, number and history. */
  async openAccount(kind: AccountKind) {
    await reply(null, 200);
    openAccount(kind);
  },
  /** Newest first. */
  getTransactions: (): Promise<Transaction[]> => reply([...records.transactions]),
  async getTransaction(id: string): Promise<Transaction> {
    const found = [
      ...records.transactions,
      ...records.parked.transactions,
      ...records.goalTransactions,
    ].find((t) => t.id === id);
    await reply(null, 250);
    if (!found) throw new Error('Transaction not found');
    return found;
  },

  /** People paid before, latest first. */
  getRecipients: (): Promise<Party[]> => reply([...records.recipients]),
  getLinkedAccount: (): Promise<Party> => reply(records.linkedAccount, 200),

  /** Name check. The names are made up. */
  async findName(bankName: string, accountNumber: string): Promise<string> {
    await reply(null, 900);
    const own = [records.account, records.parked.account].some(
      (a) => a.accountNumber === accountNumber,
    );
    if (bankName === HOME_BANK && own) {
      throw new UserError('This is your own account. Choose another one.');
    }
    if (accountNumber.endsWith('0000')) {
      throw new UserError('No account found. Check the number and the bank.');
    }
    const known = [...records.recipients, records.linkedAccount].find(
      (p) => p.bank === bankName && p.account === accountNumber,
    );
    if (known) return known.name;
    return madeUpName(accountNumber);
  },

  getFee: (bankName: string, amount: Kobo): Promise<Kobo> => reply(feeFor(bankName, amount), 300),

  async transfer({ requestId, to, amount, note, outcome }: TransferRequest): Promise<Transaction> {
    await reply(null, 1600);
    const earlier = records.sent.get(requestId);
    if (earlier) return earlier;

    checkCanSend(amount);
    const fee = feeFor(to.bank, amount);
    if (amount + fee > records.balance) {
      throw new UserError(`You have ${formatNaira(records.balance)}. Send a smaller amount.`);
    }
    // A reversed payment leaves and comes back, so the balance ends where it started.
    if (outcome === 'successful' || outcome === 'pending') records.balance -= amount + fee;

    const at = Date.now();
    const transaction: Transaction = {
      id: `s${at}`,
      title: to.name,
      detail: `Transfer to ${to.bank}`,
      amount: -amount,
      at,
      reference: newReference(at),
      status: outcome,
      fee,
      note: note || undefined,
      party: to,
    };
    records.sent.set(requestId, transaction);
    records.transactions = [transaction, ...records.transactions];
    if (!same(to, records.linkedAccount)) {
      records.recipients = [to, ...records.recipients.filter((p) => !same(p, to))];
      // Moving money to your own bank is not spending, so it is not saved from.
      saveFrom(transaction);
    }
    return transaction;
  },

  /** Pays for anything besides a bank transfer: bills, savings, ajo, flights and shares. */
  async pay({ order, requestId, outcome }: OrderRequest): Promise<Transaction> {
    await reply(null, 1600);
    const earlier = records.sent.get(requestId);
    if (earlier) return earlier;

    const { effect, amount, fee, direction } = order;
    const out = direction === 'out';
    if (out) checkCanSend(amount, order.service);
    if (effect?.kind === 'reward' && amount !== rewardsReady()) {
      throw new UserError('These rewards have already been collected.');
    }
    if (out && amount + fee > records.balance) {
      throw new UserError(`You have ${formatNaira(records.balance)}, which is not enough.`);
    }
    const goal = effect?.kind === 'goal' ? records.goals.find((g) => g.id === effect.id) : undefined;
    const stock =
      effect?.kind === 'stock' ? records.stocks.find((s) => s.ticker === effect.ticker) : undefined;
    if (!out && goal && amount > goal.saved) throw new UserError('This goal does not have that much.');
    if (effect?.kind === 'spend-save' && amount > records.spendSave.saved) {
      throw new UserError(`You have saved ${formatNaira(records.spendSave.saved)}.`);
    }
    if (!out && stock && effect?.kind === 'stock' && -effect.units > stock.units) {
      throw new UserError(`You own ${stock.units} units.`);
    }

    const worked = outcome === 'successful';
    // Money going out leaves at once. Money coming in only counts when it has arrived.
    if (out && (worked || outcome === 'pending')) records.balance -= amount + fee;
    if (!out && worked) records.balance += amount;
    const at = Date.now();
    const id = `p${at}`;
    if (worked && effect) applyEffect(order, id);

    const transaction: Transaction = {
      id,
      title: order.title,
      detail: order.detail,
      amount: out ? -amount : amount,
      at,
      reference: newReference(at),
      status: outcome,
      service: order.service,
      party: order.party,
      fee: out ? fee : undefined,
      lines: order.lines,
      goalId: goal?.id,
      codes:
        worked && effect?.kind === 'codes'
          ? Array.from({ length: effect.count }, (_, i) => ({
              label: effect.count > 1 ? `${effect.label} ${i + 1}` : effect.label,
              value: madeUpCode(effect.digits),
            }))
          : undefined,
    };
    records.sent.set(requestId, transaction);
    records.transactions = [transaction, ...records.transactions];
    saveFrom(transaction);
    return transaction;
  },

  getLimits: (): Promise<BudgetLimits> => reply({ ...records.limits }, 300),
  /** No amount removes the limit. */
  async setLimit(id: BudgetId, amount?: Kobo) {
    await reply(null, 400);
    records.limits = { ...records.limits, [id]: amount };
  },
  /** Spending for the four months before last month, oldest first. */
  getOlderSpending: (): Promise<Kobo[]> => reply(records.olderSpending, 300),
};

/** Digits in groups of four, such as "4821 0937". */
const madeUpCode = (digits: number) =>
  Array.from({ length: digits }, () => Math.floor(Math.random() * 10))
    .join('')
    .replace(/(\d{4})(?=\d)/g, '$1 ');

function applyEffect({ effect, amount, direction }: OrderRequest['order'], transactionId: string) {
  if (effect?.kind === 'goal') {
    const change = direction === 'out' ? amount : -amount;
    records.goals = records.goals.map((goal) =>
      goal.id === effect.id
        ? {
            ...goal,
            saved: goal.saved + change,
            monthly: goal.monthly.map((m, i) =>
              i === goal.monthly.length - 1 ? { ...m, amount: Math.max(0, m.amount + change) } : m,
            ),
          }
        : goal,
    );
  } else if (effect?.kind === 'lock') {
    const { name, until, interest } = effect;
    const startedAt = Date.now();
    records.locks = [{ id: `l${startedAt}`, name, amount, interest, startedAt, until }, ...records.locks];
  } else if (effect?.kind === 'escrow') {
    const { item, vendor, deliverBy } = effect;
    const at = Date.now();
    records.escrows = [
      { id: `e${at}`, item, vendor, amount, deliverBy, status: 'paid', times: { paid: at }, transactionId },
      ...records.escrows,
    ];
  } else if (effect?.kind === 'ajo') {
    records.circles = records.circles.map((c) => (c.id === effect.id ? { ...c, paid: true } : c));
  } else if (effect?.kind === 'spend-save') {
    const { spendSave } = records;
    records.spendSave = { ...spendSave, saved: spendSave.saved - amount };
  } else if (effect?.kind === 'reward') {
    records.friends = records.friends.map((f) =>
      f.status === 'ready' ? { ...f, status: 'paid' } : f,
    );
  } else if (effect?.kind === 'card') {
    addCard(effect.card, effect.name, effect.replaces);
  } else if (effect?.kind === 'stock') {
    records.stocks = records.stocks.map((s) =>
      s.ticker === effect.ticker ? { ...s, units: s.units + effect.units } : s,
    );
  }
}
