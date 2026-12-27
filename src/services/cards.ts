/** Debit cards. The numbers are made up and nothing here can pay for anything. */
import { type Kobo } from '@/utils/money';

import { UserError } from './errors';
import { records, reply } from './records';
import { type BankCard, type CardKind, type CardSetting } from './types';

/** What a new card costs. A physical card includes delivery. */
export const CARD_PRICE: Record<CardKind, Kobo> = { virtual: 500_00, physical: 2_500_00 };

const change = (id: string, next: Partial<BankCard>) => {
  if (!records.cards.some((c) => c.id === id)) throw new UserError('This card is closed.');
  records.cards = records.cards.map((c) => (c.id === id ? { ...c, ...next } : c));
};

export const cards = {
  getAll: (): Promise<BankCard[]> => reply([...records.cards]),
  async get(id: string): Promise<BankCard> {
    await reply(null, 250);
    const found = records.cards.find((c) => c.id === id);
    if (!found) throw new Error('Card not found');
    return found;
  },
  /** The PIN is checked before this. These numbers are never real. */
  async getDetails(id: string) {
    await reply(null, 500);
    const card = await cards.get(id);
    return { number: `0000 0000 0000 ${card.last4}`, code: '000' };
  },
  async setFrozen(id: string, frozen: boolean) {
    await reply(null, 400);
    change(id, { status: frozen ? 'frozen' : 'active' });
  },
  async activate(id: string) {
    await reply(null, 600);
    change(id, { status: 'active', arrives: undefined });
  },
  async setLimit(id: string, dayLimit: Kobo) {
    await reply(null, 400);
    change(id, { dayLimit });
  },
  async setSetting(id: string, setting: CardSetting, on: boolean) {
    await reply(null, 300);
    change(id, { [setting]: on });
  },
};
