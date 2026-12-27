import { statusLook } from '@/components/ui/icon';
import { type Account, type Transaction } from '@/services/types';
import { lightColors as colors } from '@/theme';

import { fullDate } from './date';
import { formatNaira } from './money';

/** Names and notes are typed by people, so they must never run as HTML. */
const safe = (text: string) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const page = (title: string, body: string) => `<!doctype html><html><head><meta charset="utf-8">
<title>${safe(title)}</title><style>
@page { margin: 32px }
body { font-family: system-ui, Roboto, sans-serif; color: ${colors.textPrimary}; margin: 0 }
h1 { color: ${colors.brand}; font-size: 24px; margin: 0 0 4px }
h2 { font-size: 34px; margin: 20px 0 4px }
p { color: ${colors.textSecondary}; margin: 4px 0 }
table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px }
td, th { padding: 10px 4px; border-bottom: 1px solid ${colors.border}; text-align: left }
td:last-child, th:last-child { text-align: right }
.demo { margin-top: 24px; font-size: 12px }
</style></head><body><h1>Peak Remit</h1>${body}
<p class="demo">Demo only. No real money was moved.</p></body></html>`;

/** The lines on a receipt, on the details screen and in the PDF. */
export function transactionLines(t: Transaction): { label: string; value: string }[] {
  const moneyIn = t.amount > 0;
  return [
    ...(t.party
      ? [
          { label: moneyIn ? 'From' : 'To', value: t.party.name },
          { label: 'Bank', value: t.party.bank },
          { label: 'Account number', value: t.party.account },
        ]
      : [{ label: 'For', value: `${t.title}, ${t.detail}` }]),
    ...(t.lines ?? []),
    ...(t.codes ?? []),
    ...(t.fee === undefined ? [] : [{ label: 'Fee', value: t.fee ? formatNaira(t.fee) : 'Free' }]),
    ...(t.note ? [{ label: 'Note', value: t.note }] : []),
    { label: 'Date', value: fullDate(t.at) },
    { label: 'Reference', value: t.reference },
  ];
}

export const receiptHtml = (t: Transaction, account: Account) =>
  page(
    `Receipt ${t.reference}`,
    `<p>Receipt</p><h2>${formatNaira(Math.abs(t.amount))}</h2><p>${statusLook[t.status].label}</p>
<table>${[{ label: 'Account holder', value: account.firstName }, ...transactionLines(t)]
      .map(({ label, value }) => `<tr><td>${safe(label)}</td><td>${safe(value)}</td></tr>`)
      .join('')}</table>`,
  );

export const statementHtml = (
  period: string,
  account: Account,
  items: Transaction[],
  totals: { moneyIn: number; moneyOut: number },
) =>
  page(
    `Statement ${period}`,
    `<p>Account statement: ${safe(period)}</p>
<p>${safe(account.firstName)}, ${safe(account.accountNumber)}</p>
<p>Money in ${formatNaira(totals.moneyIn)}. Money out ${formatNaira(totals.moneyOut)}, with fees.</p>
<table><tr><th>Date</th><th>Details</th><th>Status</th><th>Amount</th></tr>${items
      .map(
        (t) =>
          `<tr><td>${fullDate(t.at)}</td><td>${safe(t.title)}<br>${safe(t.detail)}</td><td>${
            statusLook[t.status].label
          }</td><td>${formatNaira(t.amount, { signed: true })}</td></tr>`,
      )
      .join('')}</table>`,
  );
