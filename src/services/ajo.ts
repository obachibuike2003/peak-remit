/**
 * Ajo circles. A private circle is joined with its invite code. A public one is in a list that
 * anyone can join, so everyone in it, and the person who starts it, passes an ID check first.
 */
import { type Kobo } from '@/utils/money';
import { cleanPhone } from '@/utils/phone';

import { UserError } from './errors';
import { madeUpName, notify, records, reply } from './records';
import { type AjoCircle } from './types';

const isMine = (circle: AjoCircle) => circle.members.some((m) => m.you);
export const placesLeft = (circle: AjoCircle) => circle.members.filter((m) => !m.name).length;

/** Made-up answers for the ID check. */
export const DEMO_CHECK = {
  work: 'I have a business',
  address: '8 Adeola Street, Yaba, Lagos',
  contact: 'Emeka Okonkwo',
  phone: '08035550199',
};

export const WORK = ['I have a business', 'I am paid a salary', 'I am a student', 'Something else'];

function find(id: string) {
  const circle = records.circles.find((c) => c.id === id);
  if (!circle) throw new Error('Circle not found');
  return circle;
}

function change(id: string, next: Partial<AjoCircle>) {
  records.circles = records.circles.map((c) => (c.id === id ? { ...c, ...next } : c));
}

export const ajo = {
  getMine: (): Promise<AjoCircle[]> => reply(records.circles.filter(isMine)),
  /** Public circles with room that the person is not in yet. */
  getPublic: (): Promise<AjoCircle[]> =>
    reply(records.circles.filter((c) => c.open && !isMine(c) && placesLeft(c) > 0)),
  async get(id: string): Promise<AjoCircle> {
    await reply(null, 300);
    return find(id);
  },

  /** Whether the ID check is done. */
  getChecked: (): Promise<boolean> => reply(records.ajoChecked, 200),
  /** The answers are looked at and dropped. Nothing about the person or their contact is kept. */
  async checkDetails({ phone }: { phone: string }) {
    await reply(null, 1000);
    if (cleanPhone(phone) !== DEMO_CHECK.phone) {
      throw new UserError('Use the demo number only. Tap "Fill it in".');
    }
  },
  async finishCheck() {
    await reply(null, 200);
    records.ajoChecked = true;
  },

  async create(input: {
    name: string;
    amount: Kobo;
    every: AjoCircle['every'];
    people: number;
    open: boolean;
  }): Promise<AjoCircle> {
    await reply(null, 700);
    const { name, amount, every, people, open } = input;
    if (open && !records.ajoChecked) throw new UserError('Finish the ID check first.');
    const now = Date.now();
    // Strangers join a public circle, so the person who starts it takes the money last.
    const yours = open ? people - 1 : 0;
    const circle: AjoCircle = {
      id: `c${now}`,
      name,
      amount,
      every,
      open,
      host: 'You',
      members: Array.from({ length: people }, (_, i) =>
        i === yours ? { name: 'You', you: true } : {},
      ),
      round: 1,
      paid: false,
      code: `AJO-${String(now).slice(-4)}`,
    };
    records.circles = [circle, ...records.circles];
    return circle;
  },

  /** Finds a circle from its invite code. */
  async findByCode(code: string): Promise<AjoCircle> {
    await reply(null, 600);
    const typed = code.trim().toUpperCase();
    const circle = records.circles.find((c) => c.code === typed);
    if (!circle) throw new UserError('No circle has this code. Check it and try again.');
    if (isMine(circle)) throw new UserError('You are already in this circle.');
    if (placesLeft(circle) === 0) throw new UserError('This circle is full.');
    return circle;
  },

  /** Takes an open turn, from 1. No money moves until the circle is full. */
  async join(id: string, turn: number) {
    await reply(null, 900);
    const circle = find(id);
    if (isMine(circle)) throw new UserError('You are already in this circle.');
    if (circle.open && !records.ajoChecked) throw new UserError('Finish the ID check first.');
    if (!circle.members[turn - 1] || circle.members[turn - 1].name) {
      throw new UserError('Someone has taken this turn. Choose another one.');
    }
    change(id, {
      members: circle.members.map((m, i) => (i === turn - 1 ? { name: 'You', you: true } : m)),
    });
  },

  /** Only before the circle starts. If you started it, it closes for everyone. */
  async leave(id: string) {
    await reply(null, 700);
    const circle = find(id);
    if (placesLeft(circle) === 0) {
      throw new UserError('This circle has started, so you cannot leave now.');
    }
    if (circle.host === 'You') records.circles = records.circles.filter((c) => c.id !== id);
    else change(id, { members: circle.members.map((m) => (m.you ? {} : m)) });
  },

  /** Demo only: acts out other people taking the open places. */
  async othersJoin(id: string) {
    await reply(null, 700);
    const circle = find(id);
    change(id, {
      members: circle.members.map((m, i) => {
        if (m.name) return m;
        const name = madeUpName(String(17 + i * 23));
        // Strangers see only the first letter of a surname.
        return { name: circle.open ? name.replace(/ (\w).*/, ' $1.') : name };
      }),
    });
    notify('ajo', `${circle.name} has started`, 'Everyone has joined. Your first payment is due.');
  },
};
