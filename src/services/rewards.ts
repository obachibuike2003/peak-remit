/** Invites. Collecting a reward is a normal payment in, so it goes through `bank.pay`. */
import { records, reply } from './records';
import { REWARD, rewardsReady } from './rewards-rules';
import { type Rewards } from './types';

export { REWARD } from './rewards-rules';

export const rewards = {
  get: (): Promise<Rewards> =>
    reply({
      code: 'ADAEZE25',
      friends: [...records.friends],
      ready: rewardsReady(),
      collected: records.friends.filter((f) => f.status === 'paid').length * REWARD,
    }),
};
