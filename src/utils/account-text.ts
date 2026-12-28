import { type Account } from '@/services/types';

import { formatNaira } from './money';

/** Says how much there is, and names the account when it is the business one. */
export const youHave = ({ kind, balance }: Account) =>
  `You have ${formatNaira(balance)}${kind === 'business' ? ' in your business account' : ''}`;
