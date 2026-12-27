import { type Kobo } from '@/utils/money';

import { records } from './records';

/** For each friend who joins and makes a first payment. */
export const REWARD: Kobo = 1_000_00;

export const rewardsReady = (): Kobo =>
  records.friends.filter((f) => f.status === 'ready').length * REWARD;
