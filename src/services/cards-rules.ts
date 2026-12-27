import { dayStart } from '@/utils/date';

import { notify, records } from './records';
import { type BankCard, type CardKind } from './types';

const DELIVERY_DAYS = 5;

/** Makes a card once it is paid for. A replaced card stops working and is taken off the list. */
export function addCard(kind: CardKind, name: string, replaces?: string) {
  const at = Date.now();
  const old = records.cards.find((c) => c.id === replaces);
  const date = new Date(at);
  const virtual = kind === 'virtual';
  const card: BankCard = {
    id: `c${at}`,
    kind,
    name,
    last4: String(at).slice(-4),
    expires: `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getFullYear() + 3).slice(-2)}`,
    status: virtual ? 'active' : 'coming',
    arrives: virtual ? undefined : dayStart(DELIVERY_DAYS),
    dayLimit: old?.dayLimit ?? 100_000_00,
    spentToday: 0,
    online: old?.online ?? true,
    abroad: old?.abroad ?? false,
    atm: old?.atm ?? !virtual,
  };
  records.cards = [card, ...records.cards.filter((c) => c.id !== replaces)];
  notify(
    'card',
    virtual ? 'Your virtual card is ready' : 'Your card is on the way',
    `${name}, ending in ${card.last4}.`,
  );
}
