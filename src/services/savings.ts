/** Goals, locked savings and ajo. Fake, like everything in this folder. */
import { lastMonths, timeLeft } from '@/utils/date';
import { type Kobo } from '@/utils/money';

import { goals as firstGoals } from './fake-data';
import { records, reply } from './records';
import {
  type AjoCircle,
  type AutoSave,
  type Goal,
  type GoalKind,
  type Lock,
  type Transaction,
} from './types';

/** Yearly interest in percent. Longer locks earn more. */
export const lockRate = (days: number) => (days < 90 ? 8 : days < 180 ? 10 : days < 365 ? 12 : 14);

export const lockInterest = (amount: Kobo, days: number): Kobo =>
  Math.round((amount * lockRate(days) * days) / 36_500);

export const savings = {
  getGoals: (): Promise<Goal[]> => reply(records.goals),
  async getGoal(id: string): Promise<Goal> {
    await reply(null);
    const goal = records.goals.find((g) => g.id === id);
    if (!goal) throw new Error('Goal not found');
    return goal;
  },
  /** Seen from the goal, so money put in is positive. */
  async getGoalTransactions(id: string): Promise<Transaction[]> {
    const recent = [...records.transactions, ...records.parked.transactions]
      .filter((t) => t.goalId === id)
      .map((t) => ({ ...t, amount: -t.amount }))
      .sort((a, b) => b.at - a.at);
    const older = firstGoals.some((g) => g.id === id) ? records.goalTransactions : [];
    return reply([...recent, ...older]);
  },
  async createGoal(input: {
    name: string;
    kind: GoalKind;
    target: Kobo;
    until: number;
  }): Promise<Goal> {
    await reply(null, 700);
    const goal: Goal = {
      id: `g${Date.now()}`,
      name: input.name,
      note: '',
      kind: input.kind,
      saved: 0,
      target: input.target,
      timeLeft: timeLeft(input.until),
      growth: 0,
      growthSince: '',
      monthly: lastMonths().map((month) => ({ month, amount: 0 })),
    };
    records.goals = [goal, ...records.goals];
    return goal;
  },
  /** No plan turns it off. */
  async setAuto(id: string, auto?: AutoSave) {
    await reply(null, 600);
    records.goals = records.goals.map((g) => (g.id === id ? { ...g, auto } : g));
  },

  getLocks: (): Promise<Lock[]> => reply(records.locks),

  getCircles: (): Promise<AjoCircle[]> => reply(records.circles),
  async getCircle(id: string): Promise<AjoCircle> {
    await reply(null, 300);
    const circle = records.circles.find((c) => c.id === id);
    if (!circle) throw new Error('Circle not found');
    return circle;
  },
  async createCircle(input: {
    name: string;
    amount: Kobo;
    every: AjoCircle['every'];
    people: number;
  }): Promise<AjoCircle> {
    await reply(null, 700);
    const now = Date.now();
    const circle: AjoCircle = {
      id: `c${now}`,
      name: input.name,
      amount: input.amount,
      every: input.every,
      members: Array.from({ length: input.people }, (_, i) =>
        i === 0 ? { name: 'You', you: true } : {},
      ),
      round: 1,
      paid: false,
      code: `AJO-${String(now).slice(-4)}`,
    };
    records.circles = [circle, ...records.circles];
    return circle;
  },
};
