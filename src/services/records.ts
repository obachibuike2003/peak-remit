import {
  account,
  autoPayments,
  botOrders,
  cards,
  circles,
  devices,
  disputes,
  friends,
  goals,
  goalTransactions,
  limits,
  linkedAccount,
  locks,
  messages,
  notices,
  profile,
  recipients,
  stocks,
  trader,
  transactions,
} from './fake-data';
import { type Notice, type Transaction } from './types';

/** Stands in for the bank's own database. Resets when the app restarts. Screens never read it. */
export const records = {
  balance: account.balance,
  transactions,
  recipients,
  goals,
  goalTransactions,
  locks,
  circles,
  stocks,
  limits,
  linkedAccount,
  autoPayments,
  trader,
  botOrders,
  cards,
  devices,
  disputes,
  friends,
  messages,
  notices,
  profile,
  /** Finished payments by request id, so a repeat never pays twice. */
  sent: new Map<string, Transaction>(),
};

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
