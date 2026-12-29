import { RoundLogo } from '@/components/bank-logo';
import { Icon } from '@/components/ui';

const LOGOS: Record<string, number> = {
  '1xBet': require('@/assets/betting/1xbet.png'),
  Bet9ja: require('@/assets/betting/bet9ja.png'),
  BetKing: require('@/assets/betting/betking.png'),
  Betway: require('@/assets/betting/betway.png'),
  MSport: require('@/assets/betting/msport.png'),
  NairaBet: require('@/assets/betting/nairabet.png'),
  SportyBet: require('@/assets/betting/sportybet.png'),
};

/** For the `picture` of a picker. The name is always written next to it. */
export const bettingLogo = (company: string, size: number) => (
  <RoundLogo source={LOGOS[company]} size={size}>
    <Icon name="football-outline" size={size * 0.5} color="controlInk" />
  </RoundLogo>
);
