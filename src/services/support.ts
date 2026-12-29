/** Help: chat with automatic answers, and reports about payments. */
import { formatNaira } from '@/utils/money';

import { UserError } from './errors';
import { inAccountOf, newReference, notify, records, reply } from './records';
import { type ChatMessage, type Dispute, type DisputeStatus } from './types';

export const REASONS = [
  'The money did not arrive',
  'I paid twice',
  'The amount is wrong',
  'I did not make this payment',
  'Something else',
];
export const NOT_ME = 'I did not make this payment';

/** Long numbers and codes must never be sent to anyone, not even to support. */
function hasSecret(text: string) {
  const joined = text.replace(/(\d)[\s.-]+(?=\d)/g, '$1');
  return /\d{11,}/.test(joined) || (/\b(pin|passcode|password|cvv|otp|code)\b/i.test(text) && /\d{3,}/.test(joined));
}

export const SECRET_WARNING =
  'Take out the PIN, BVN, card number or code. We will never ask you for them.';

const ANSWERS: [RegExp, string][] = [
  [/person|human|agent|call/i, 'I have told our team. Someone will answer here in about 10 minutes.'],
  [/card|atm/i, 'Open Cards and tap your card. You can freeze it, change its limit or replace it there.'],
  [/lost|stolen|hack|fraud|scam/i, 'Freeze your account now: open Profile, then Security. Then tell us what happened.'],
  [/arriv|money|transfer|pending|sent|refund/i, 'Most transfers arrive in a few minutes. If it has been over 24 hours, open the payment and tap Report a problem.'],
  [/limit|level|upgrade/i, 'You can raise your daily limit in Profile. Tap Account level.'],
];

const add = (from: ChatMessage['from'], text: string) => {
  const at = Date.now();
  records.messages = [...records.messages, { id: `m${at}-${from}`, from, text, at }];
};

const NEXT: Record<DisputeStatus, DisputeStatus> = {
  received: 'checking',
  checking: 'resolved',
  resolved: 'resolved',
};

export const support = {
  /** Oldest first. */
  getMessages: (): Promise<ChatMessage[]> => reply([...records.messages], 250),
  async send(text: string) {
    if (hasSecret(text)) throw new UserError(SECRET_WARNING);
    await reply(null, 250);
    add('you', text);
  },
  /** Demo only: an automatic answer to the last message. */
  async answer(text: string) {
    await reply(null, 1400);
    const found = ANSWERS.find(([words]) => words.test(text));
    add('us', found?.[1] ?? 'Thank you. Tell us a little more, or say "person" to talk to our team.');
  },

  /** Open ones first, then the newest. */
  getDisputes: (): Promise<Dispute[]> =>
    reply(
      [...records.disputes].sort(
        (a, b) =>
          Number(a.status === 'resolved') - Number(b.status === 'resolved') ||
          (b.times.received ?? 0) - (a.times.received ?? 0),
      ),
    ),
  async getDispute(id: string): Promise<Dispute> {
    await reply(null, 250);
    const found = records.disputes.find((d) => d.id === id);
    if (!found) throw new Error('Report not found');
    return found;
  },
  async report(transactionId: string, reason: string, note: string): Promise<Dispute> {
    if (hasSecret(note)) throw new UserError(SECRET_WARNING);
    await reply(null, 800);
    if (records.disputes.some((d) => d.transactionId === transactionId)) {
      throw new UserError('You have already reported this payment. See it in Help.');
    }
    const payment = records.transactions.find((t) => t.id === transactionId);
    if (!payment) throw new UserError('Choose the payment you want to report.');
    // These have their own refund, so a report here could pay the money back twice.
    if (payment.service === 'escrow') {
      throw new UserError('Open this order in Pay on delivery and tap "There is a problem".');
    }
    const at = Date.now();
    const made: Dispute = {
      id: `d${at}`,
      reference: `DR-${String(at).slice(-4)}`,
      transactionId,
      title: payment.title,
      amount: payment.amount,
      reason,
      note: note || undefined,
      status: 'received',
      times: { received: at },
    };
    records.disputes = [made, ...records.disputes];
    return made;
  },

  /** Demo only: acts out our team moving the report to its next step. */
  async advance(id: string) {
    await reply(null, 700);
    const found = records.disputes.find((d) => d.id === id);
    if (!found || found.status === 'resolved') return;
    const status = NEXT[found.status];
    const outcome = status === 'resolved' ? inAccountOf(found.transactionId, () => resolve(found)) : undefined;
    records.disputes = records.disputes.map((d) =>
      d.id === id ? { ...d, status, outcome, times: { ...d.times, [status]: Date.now() } } : d,
    );
    notify(
      'help',
      outcome ? 'Your report is finished' : 'We are checking your report',
      `${found.title}, ${found.reference}.`,
    );
  },
};

/** Ends a report: finishes a waiting payment, or gives the money back for one that went out. */
function resolve({ transactionId }: Dispute) {
  const payment = records.transactions.find((t) => t.id === transactionId);
  if (!payment) return 'We checked this payment and closed the report.';
  if (payment.amount > 0) return 'We checked this payment. The amount you got is right.';
  if (payment.status === 'pending') {
    records.transactions = records.transactions.map((t) =>
      t.id === transactionId ? { ...t, status: 'successful' } : t,
    );
    return 'The payment has now gone through.';
  }
  if (payment.status !== 'successful') {
    return 'This payment did not go through, and no money left your account.';
  }
  const at = Date.now();
  const amount = (payment.fee ?? 0) - payment.amount;
  records.balance += amount;
  records.transactions = [
    {
      id: `r${at}`,
      title: 'Refund',
      detail: payment.title,
      amount,
      at,
      reference: newReference(at),
      status: 'successful',
    },
    ...records.transactions,
  ];
  return `We put ${formatNaira(amount)} back in your account.`;
}
