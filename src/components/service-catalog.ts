import { type Href } from 'expo-router';

import { type ServiceId } from '@/services/types';

export interface Service {
  id: ServiceId;
  /** Short name under the picture. */
  label: string;
  about: string;
  href: Href;
}

export const SERVICES: Service[] = [
  { id: 'airtime', label: 'Airtime', about: 'Top up any Nigerian number', href: '/pay/airtime' },
  { id: 'data', label: 'Data', about: 'Buy data for any network', href: '/pay/data' },
  { id: 'flights', label: 'Flights', about: 'Book local and international flights', href: '/pay/flights' },
  { id: 'ajo', label: 'Ajo', about: 'Save in turns with your people, or join others', href: '/ajo' },
  { id: 'education', label: 'Education', about: 'Buy WAEC and NECO tokens', href: '/pay/education' },
  { id: 'spend-save', label: 'Spend & save', about: 'Save a little each time you pay', href: '/spend-save' },
  { id: 'stocks', label: 'Stocks', about: 'Buy and sell shares', href: '/stocks' },
  { id: 'international', label: "Int'l payment", about: 'Send money to other countries', href: '/pay/international' },
  { id: 'escrow', label: 'Pay on delivery', about: 'The vendor is paid when your goods come', href: '/escrow' },
  { id: 'electricity', label: 'Electricity', about: 'Buy prepaid units or pay a bill', href: '/pay/electricity' },
  { id: 'tv', label: 'Cable TV', about: 'Renew your TV plan', href: '/pay/tv' },
  { id: 'betting', label: 'Betting', about: 'Add money to your betting wallet', href: '/pay/betting' },
  { id: 'savings', label: 'Savings', about: 'Save for your goals', href: '/savings' },
  { id: 'locked-savings', label: 'Locked savings', about: 'Lock money until a date you pick', href: '/locked' },
  { id: 'autopay', label: 'Auto pay', about: 'Pay bills and people on time', href: '/autopay' },
  { id: 'budget', label: 'Budget', about: 'See where your money goes', href: '/budget' },
  { id: 'cards', label: 'Cards', about: 'Get, freeze and control your cards', href: '/cards' },
  { id: 'invite', label: 'Invite', about: 'Invite friends and earn rewards', href: '/invite' },
];

export const findService = (id: ServiceId) => SERVICES.find((s) => s.id === id);
