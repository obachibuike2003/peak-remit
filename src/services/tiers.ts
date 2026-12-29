import { type Kobo } from '@/utils/money';

import { type AccountKind, type Tier } from './types';

export interface Level {
  tier: Tier;
  name: string;
  dayLimit: Kobo;
  needs: string;
}

/** Made-up limits for the demo. A business starts from its owner's checks, then goes higher. */
const LEVELS: Record<AccountKind, Level[]> = {
  personal: [
    { tier: 1, name: 'Level 1', dayLimit: 50_000_00, needs: 'Phone number' },
    { tier: 2, name: 'Level 2', dayLimit: 500_000_00, needs: 'BVN, NIN and a selfie' },
    { tier: 3, name: 'Level 3', dayLimit: 5_000_000_00, needs: 'Proof of address' },
  ],
  business: [
    { tier: 1, name: 'Level 1', dayLimit: 50_000_00, needs: 'Phone number' },
    { tier: 2, name: 'Level 2', dayLimit: 500_000_00, needs: "Owner's BVN, NIN and a selfie" },
    { tier: 3, name: 'Level 3', dayLimit: 10_000_000_00, needs: 'Business name and CAC number' },
    { tier: 4, name: 'Level 4', dayLimit: 50_000_000_00, needs: 'What you do, business address and tax number' },
    { tier: 5, name: 'Level 5', dayLimit: 200_000_000_00, needs: 'Owner details and business papers' },
  ],
};

export const levelsOf = (kind: AccountKind) => LEVELS[kind];

export const levelOf = (kind: AccountKind, tier: Tier): Level => {
  const levels = LEVELS[kind];
  return levels[Math.min(tier, levels.length) - 1];
};

export const topLevel = (kind: AccountKind): Level => LEVELS[kind][LEVELS[kind].length - 1];
