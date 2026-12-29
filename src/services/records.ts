import {
  account,
  autoPayments,
  botOrders,
  businessAccount,
  businessOlderSpending,
  businessRecipients,
  businessTransactions,
  cards,
  circles,
  devices,
  disputes,
  escrows,
  friends,
  goals,
  goalTransactions,
  limits,
  linkedAccount,
  locks,
  messages,
  notices,
  olderSpending,
  profile,
  recipients,
  sales,
  stocks,
  trader,
  transactions,
} from './fake-data';
import {
  type Account,
  type AccountKind,
  type BudgetLimits,
  type BusinessDetails,
  type Notice,
  type Party,
  type SpendSave,
  type Transaction,
} from './types';

/** What belongs to one account. Goals, cards, the bot and the rest are shared by both. */
interface Ledger {
  account: Account;
  balance: number;
  transactions: Transaction[];
  recipients: Party[];
  limits: BudgetLimits;
  olderSpending: number[];
  spendSave: SpendSave;
}

const personal: Ledger = {
  account,
  balance: account.balance,
  transactions,
  recipients,
  limits,
  olderSpending,
  spendSave: { on: false, percent: 5, saved: 0 },
};

const business: Ledger = {
  account: businessAccount,
  balance: businessAccount.balance,
  transactions: businessTransactions,
  recipients: businessRecipients,
  limits: {},
  olderSpending: businessOlderSpending,
  spendSave: { on: false, percent: 5, saved: 0 },
};

/** Stands in for the bank's own database. Resets when the app restarts. Screens never read it. */
export const records = {
  /** The open account. The other one waits in `parked`. */
  ...personal,
  parked: business,
  goals,
  goalTransactions,
  locks,
  circles,
  /** The ID check for public ajo circles is done. */
  ajoChecked: false,
  stocks,
  linkedAccount,
  autoPayments,
  trader,
  botOrders,
  cards,
  devices,
  disputes,
  escrows,
  sales,
  friends,
  messages,
  notices,
  profile,
  /** The owner has passed the first checks, so the business starts on Level 2. */
  business: { tier: 2 } as BusinessDetails,
  /** Finished payments by request id, so a repeat never pays twice. */
  sent: new Map<string, Transaction>(),
};

/** Swaps the open account, so every payment and page after this uses the other one. */
export function openAccount(kind: AccountKind) {
  if (records.account.kind === kind) return;
  const { account, balance, transactions, recipients, limits, olderSpending, spendSave, parked } =
    records;
  Object.assign(records, parked);
  records.parked = {
    account,
    balance,
    transactions,
    recipients,
    limits,
    olderSpending,
    spendSave,
  };
}

/** Does something in the account that holds a payment, then goes back to the open one. */
export function inAccountOf<T>(transactionId: string, work: () => T): T {
  const open = records.account.kind;
  const { account, transactions } = records.parked;
  if (transactions.some((t) => t.id === transactionId)) openAccount(account.kind);
  try {
    return work();
  } finally {
    openAccount(open);
  }
}

/** Answers after a short wait, like a real server. */
export const reply = <T>(value: T, ms = 500) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

const FIRST = ['Ngozi', 'Emeka', 'Fatima', 'Segun', 'Halima', 'Ifeoma', 'Kunle', 'Zainab', 'Uche', 'Sade'];
const LAST = ['Eze', 'Balogun', 'Musa', 'Okoro', 'Ibrahim', 'Ogunleye', 'Danjuma', 'Nwosu', 'Lawal', 'Effiong'];

/** The same number always gives the same made-up name. */
export function madeUpName(number: string) {
  const digits = Number(number.slice(-2));
  return `${FIRST[digits % 10]} ${LAST[Math.floor(digits / 10)]}`;
}

export function newReference(at: number) {
  const digits = String(at);
  return `PR-${digits.slice(-8, -4)}-${digits.slice(-4)}`;
}

/** Adds a line to the bell on Home. */
export function notify(kind: Notice['kind'], title: string, body: string) {
  const at = Date.now();
  records.notices = [
    { id: `n${at}-${records.notices.length}`, kind, title, body, at, read: false },
    ...records.notices,
  ];
}
