/** Things people can buy: airtime, data, bills, exam tokens, flights, shares. All made up. */
import { type Kobo } from '@/utils/money';

import { UserError } from './errors';
import { madeUpName, records, reply } from './records';
import { type Country, type Flight, type Plan, type Stock } from './types';

const naira = (amount: number) => amount * 100;

export const NETWORKS = ['MTN', 'Airtel', 'Glo', '9mobile'] as const;
export type Network = (typeof NETWORKS)[number];

export const TV_PROVIDERS = ['DStv', 'GOtv', 'StarTimes'] as const;
export type TvProvider = (typeof TV_PROVIDERS)[number];

export const POWER_COMPANIES = [
  'Abuja Electric',
  'Benin Electric',
  'Eko Electric',
  'Enugu Electric',
  'Ibadan Electric',
  'Ikeja Electric',
  'Jos Electric',
  'Kaduna Electric',
  'Kano Electric',
  'Port Harcourt Electric',
  'Yola Electric',
];

export const BETTING_COMPANIES = [
  '1xBet',
  'Bet9ja',
  'BetKing',
  'Betway',
  'MSport',
  'NairaBet',
  'SportyBet',
];

export const AIRPORTS = [
  { city: 'Lagos', country: 'Nigeria', code: 'LOS' },
  { city: 'Abuja', country: 'Nigeria', code: 'ABV' },
  { city: 'Port Harcourt', country: 'Nigeria', code: 'PHC' },
  { city: 'Enugu', country: 'Nigeria', code: 'ENU' },
  { city: 'Kano', country: 'Nigeria', code: 'KAN' },
  { city: 'Accra', country: 'Ghana', code: 'ACC' },
  { city: 'Dubai', country: 'United Arab Emirates', code: 'DXB' },
  { city: 'London', country: 'United Kingdom', code: 'LHR' },
];

const DATA: [string, string, number][] = [
  ['1 GB', '1 day', 500],
  ['2 GB', '2 days', 750],
  ['5 GB', '7 days', 1_500],
  ['10 GB', '30 days', 4_000],
  ['20 GB', '30 days', 6_500],
  ['75 GB', '30 days', 18_000],
];

const TV: Record<TvProvider, [string, number][]> = {
  DStv: [
    ['Padi', 4_400],
    ['Yanga', 6_000],
    ['Compact', 19_000],
    ['Premium', 44_500],
  ],
  GOtv: [
    ['Smallie', 1_900],
    ['Jinja', 3_900],
    ['Max', 8_500],
  ],
  StarTimes: [
    ['Nova', 2_100],
    ['Basic', 4_000],
    ['Classic', 6_000],
  ],
};

export const EXAMS: Plan[] = [
  { id: 'waec', name: 'WAEC', detail: 'Result checker token', price: naira(3_850) },
  { id: 'neco', name: 'NECO', detail: 'Result checker token', price: naira(1_300) },
];

/** Made-up rates. */
export const COUNTRIES: Country[] = [
  { name: 'Canada', currency: 'Canadian dollars', symbol: 'CA$', rate: naira(1_120) },
  { name: 'Germany', currency: 'euros', symbol: '\u20AC', rate: naira(1_790) },
  { name: 'Ghana', currency: 'cedis', symbol: 'GH\u20B5', rate: naira(128) },
  { name: 'Kenya', currency: 'shillings', symbol: 'KSh', rate: naira(12) },
  { name: 'South Africa', currency: 'rand', symbol: 'R', rate: naira(88) },
  { name: 'United Kingdom', currency: 'pounds', symbol: '\u00A3', rate: naira(2_060) },
  { name: 'United States', currency: 'dollars', symbol: '$', rate: naira(1_540) },
];

/** 1.5%, never less than ₦500. */
export const internationalFee = (amount: Kobo) => Math.max(naira(500), Math.round(amount * 0.015));

/** 0.5% when buying shares, never less than ₦100. */
export const stockFee = (amount: Kobo) => Math.max(naira(100), Math.round(amount * 0.005));

export const products = {
  getDataPlans: (network: Network): Promise<Plan[]> =>
    reply(
      DATA.map(([name, detail, price]) => ({
        id: `${network}-${name}`,
        name,
        detail,
        price: naira(price),
      })),
    ),

  getTvPlans: (provider: TvProvider): Promise<Plan[]> =>
    reply(
      TV[provider].map(([name, price]) => ({
        id: `${provider}-${name}`,
        name,
        detail: '1 month',
        price: naira(price),
      })),
    ),

  /** Who owns a meter, a TV card or a betting wallet. The names are made up. */
  async findCustomer(_company: string, number: string): Promise<string> {
    await reply(null, 900);
    if (number.endsWith('0000')) {
      throw new UserError('We could not find this number. Check it and try again.');
    }
    return madeUpName(number);
  },

  /** One-way flights on a day. */
  async searchFlights(from: string, to: string, date: number): Promise<Flight[]> {
    await reply(null, 1100);
    const place = (code: string) => AIRPORTS.find((a) => a.code === code);
    const abroad = [from, to].filter((code) => place(code)?.country !== 'Nigeria');
    const near = abroad.length === 0 || (abroad.length === 1 && abroad[0] === 'ACC');
    const base = abroad.length === 0 ? 118_400 : near ? 212_000 : 948_000;
    const weekend = [0, 5, 6].includes(new Date(date).getDay()) ? 14_500 : 0;
    const rows: [string, string, string, number][] = near
      ? [
          ['Air Peace', '7:10 AM', '8:25 AM', 0],
          ['Ibom Air', '11:45 AM', '1:00 PM', 9_800],
          ['United Nigeria', '5:30 PM', '6:50 PM', -12_600],
        ]
      : [
          ['Air Peace', '9:20 AM', '4:35 PM', 0],
          ['Emirates', '6:05 PM', '5:15 AM, next day', 186_000],
        ];
    return rows
      .map(([airline, leaves, lands, extra]) => ({
        id: `${from}-${to}-${airline}`,
        airline,
        leaves,
        lands,
        price: naira(base + weekend + extra),
      }))
      .sort((a, b) => a.price - b.price);
  },

  getStocks: (): Promise<Stock[]> => reply(records.stocks),
  async getStock(ticker: string): Promise<Stock> {
    await reply(null, 300);
    const stock = records.stocks.find((s) => s.ticker === ticker);
    if (!stock) throw new Error('Stock not found');
    return stock;
  },
};
