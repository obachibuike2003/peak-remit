import { type Kobo } from '@/utils/money';

import { type Tier } from './types';

/** Made-up limits for the demo. */
export const TIERS: Record<Tier, { name: string; dayLimit: Kobo; needs: string }> = {
  1: { name: 'Level 1', dayLimit: 50_000_00, needs: 'Phone number' },
  2: { name: 'Level 2', dayLimit: 500_000_00, needs: 'BVN, NIN and a selfie' },
  3: { name: 'Level 3', dayLimit: 5_000_000_00, needs: 'Proof of address' },
};
