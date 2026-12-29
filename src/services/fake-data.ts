import { dayStart, firstRun, lastMonths } from '@/utils/date';

import {
  type Account,
  type AjoCircle,
  type AutoPayment,
  type BankCard,
  type BotOrder,
  type BudgetLimits,
  type ChatMessage,
  type Device,
  type Dispute,
  type Escrow,
  type Sale,
  type Friend,
  type Goal,
  type Lock,
  type Notice,
  type Party,
  type Profile,
  type Stock,
  type Trader,
  type Transaction,
} from './types';

const naira = (amount: number) => amount * 100;

const names = lastMonths();
const months = (...amounts: number[]) =>
  names.map((month, i) => ({ month, amount: naira(amounts[i] ?? 0) }));

export const account: Account = {
  kind: 'personal',
  firstName: 'Adaeze',
  name: 'Adaeze Okonkwo',
  accountNumber: '0123456780',
  bankName: 'Peak Remit',
  balance: 234_000_50,
};

export const businessAccount: Account = {
  kind: 'business',
  firstName: 'Adaeze',
  name: 'Adaeze Stores',
  accountNumber: '0123456791',
  bankName: 'Peak Remit',
  balance: 1_482_600_75,
};

export const goals: Goal[] = [
  {
    id: 'summer-vacation',
    name: 'Summer vacation',
    note: 'Two weeks in Zanzibar with the girls',
    kind: 'travel',
    saved: naira(200_000),
    target: naira(500_000),
    timeLeft: '20 days to go',
    auto: { amount: naira(7_500), every: 'week' },
    growth: 112,
    growthSince: names[3] ?? '',
    monthly: months(38_000, 33_000, 24_000, 30_000, 43_500, 31_500),
  },
  {
    id: 'real-estate',
    name: 'Real estate',
    note: 'Deposit for a plot in Ibeju-Lekki',
    kind: 'home',
    saved: naira(1_426_000),
    target: naira(2_300_000),
    timeLeft: '2 years to go',
    growth: 38,
    growthSince: names[0] ?? '',
    monthly: months(210_000, 180_000, 246_000, 255_000, 265_000, 270_000),
  },
  {
    id: 'masters-degree',
    name: "Master's degree",
    note: 'First year fees at UNILAG',
    kind: 'education',
    saved: naira(312_000),
    target: naira(780_000),
    timeLeft: '8 months to go',
    growth: 24,
    growthSince: names[2] ?? '',
    monthly: months(45_000, 52_000, 48_000, 50_000, 55_000, 62_000),
  },
];

/** Today, so many minutes ago. */
const ago = (minutes: number) => Date.now() - minutes * 60_000;

/** An earlier day at a set time, such as on(3, 18, 52). */
const on = (daysAgo: number, hours: number, minutes: number) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.setHours(hours, minutes, 0, 0);
};

/** A set day last month. */
const lastMonth = (day: number, hours: number, minutes: number) => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() - 1, day, hours, minutes).getTime();
};

const withReference = (rows: Omit<Transaction, 'reference'>[]): Transaction[] =>
  rows
    .map((row, i) => ({ ...row, reference: `PR-7204-${String(1800 + i * 37)}` }))
    .sort((a, b) => b.at - a.at);

export const goalTransactions = withReference([
  { id: 't1', title: 'Goal top up', detail: 'From main balance', amount: naira(12_000), at: ago(130), status: 'successful' },
  { id: 't2', title: 'Goal top up', detail: 'Automatic saving', amount: naira(7_500), at: on(1, 8, 0), status: 'pending' },
  { id: 't3', title: 'Goal top up', detail: 'From main balance', amount: naira(5_000), at: on(9, 13, 25), status: 'failed' },
  { id: 't4', title: 'Goal top up', detail: 'Automatic saving', amount: naira(7_500), at: on(15, 8, 0), status: 'successful' },
]);

const chinedu: Party = { name: 'Chinedu Okafor', bank: 'Access Bank', account: '0698112043' };
const bisi: Party = { name: 'Bisi Adeyemi', bank: 'GTBank', account: '0123456789' };
const tunde: Party = { name: 'Tunde Bello', bank: 'Zenith Bank', account: '2084417735' };

export const recipients: Party[] = [bisi, chinedu, tunde];

/** The owner's account at another bank, for withdrawals. */
export const linkedAccount: Party = {
  name: 'Adaeze Okonkwo',
  bank: 'First Bank',
  account: '3051287764',
};

export const transactions = withReference([
  { id: 'h1', title: 'Airtime', detail: 'MTN 0803 555 0142', amount: naira(-2_000), at: ago(35), status: 'successful', service: 'airtime' },
  { id: 'h2', title: 'Chinedu Okafor', detail: 'Transfer received', amount: naira(45_000), at: ago(190), status: 'successful', party: chinedu, note: 'For the generator' },
  { id: 'h3', title: 'WAEC result token', detail: '1 token', amount: naira(-3_850), at: ago(320), status: 'pending', service: 'education' },
  { id: 'h4', title: 'Data', detail: 'Airtel 10 GB, 30 days', amount: naira(-4_000), at: on(1, 20, 16), status: 'successful', service: 'data' },
  { id: 'h5', title: 'Bisi Adeyemi', detail: 'Transfer to GTBank', amount: naira(-15_500), at: on(1, 16, 33), status: 'failed', party: bisi },
  { id: 'h6', title: 'Ajo contribution', detail: 'Family circle, week 6', amount: naira(-10_000), at: on(1, 9, 0), status: 'successful', service: 'ajo' },
  { id: 'h20', title: 'Pay on delivery', detail: 'Ankara fabric, Sade Balogun', amount: naira(-28_000), at: on(2, 12, 5), status: 'successful', service: 'escrow', fee: 0 },
  { id: 'h7', title: 'Flight booking', detail: 'Lagos to Abuja', amount: naira(-118_400), at: on(3, 18, 52), status: 'successful', service: 'flights' },
  { id: 'h8', title: 'Stocks', detail: 'MTN Nigeria, 40 units', amount: naira(-19_750), at: on(3, 13, 14), status: 'reversed', service: 'stocks' },
  { id: 'h9', title: 'Tunde Bello', detail: 'Transfer received', amount: naira(82_500), at: on(4, 17, 27), status: 'successful', party: tunde },
  { id: 'h10', title: 'International payment', detail: 'To Ama Mensah, Ghana', amount: naira(-60_000), at: on(4, 12, 48), status: 'pending', service: 'international' },
  { id: 'h11', title: 'Electricity', detail: 'Ikeja Electric, prepaid', amount: naira(-12_000), at: on(5, 7, 39), status: 'successful', service: 'electricity' },
  { id: 'h12', title: 'NECO token', detail: '2 tokens', amount: naira(-2_600), at: on(6, 15, 10), status: 'successful', service: 'education' },
  { id: 'h13', title: 'Ajo payout', detail: 'Office circle', amount: naira(150_000), at: on(7, 10, 0), status: 'successful', service: 'ajo' },
  { id: 'h14', title: 'Cable TV', detail: 'DStv Compact', amount: naira(-19_000), at: on(8, 20, 22), status: 'successful', service: 'tv' },
  { id: 'h15', title: 'Bisi Adeyemi', detail: 'Transfer to GTBank', amount: naira(-25_000), at: lastMonth(21, 14, 5), status: 'successful', party: bisi, fee: naira(25) },
  { id: 'h16', title: 'Data', detail: 'MTN 5 GB, 30 days', amount: naira(-2_500), at: lastMonth(14, 8, 47), status: 'successful', service: 'data' },
  { id: 'h18', title: 'Electricity', detail: 'Ikeja Electric, prepaid', amount: naira(-20_000), at: lastMonth(17, 19, 30), status: 'successful', service: 'electricity' },
  { id: 'h19', title: 'Flight booking', detail: 'Abuja to Lagos', amount: naira(-104_600), at: lastMonth(9, 9, 12), status: 'successful', service: 'flights' },
  { id: 'h17', title: 'Tunde Bello', detail: 'Transfer received', amount: naira(64_000), at: lastMonth(6, 11, 18), status: 'successful', party: tunde },
]);

const mainland: Party = { name: 'Mainland Fabrics Ltd', bank: 'Zenith Bank', account: '1014477362' };
const kemi: Party = { name: 'Kemi Adewale', bank: 'Moniepoint', account: '8064419027' };
const lekki: Party = { name: 'Lekki Fashion Hub', bank: 'Access Bank', account: '0771930458' };

export const businessRecipients: Party[] = [mainland, kemi];

export const businessTransactions = withReference([
  { id: 'b1', title: 'Lekki Fashion Hub', detail: 'Transfer received', amount: naira(186_000), at: ago(48), status: 'successful', party: lekki, note: 'Invoice 0142' },
  { id: 'b2', title: 'Mainland Fabrics Ltd', detail: 'Transfer to Zenith Bank', amount: naira(-240_000), at: ago(210), status: 'successful', party: mainland, fee: naira(50), note: 'New stock' },
  { id: 'b3', title: 'Data', detail: 'MTN 20 GB, 30 days', amount: naira(-7_500), at: on(1, 9, 20), status: 'successful', service: 'data' },
  { id: 'b4', title: 'Ngozi Eze', detail: 'Transfer received', amount: naira(32_500), at: on(1, 15, 42), status: 'successful' },
  { id: 'b5', title: 'Kemi Adewale', detail: 'Transfer to Moniepoint', amount: naira(-85_000), at: on(2, 17, 5), status: 'pending', party: kemi, fee: naira(50), note: 'Salary' },
  { id: 'b6', title: 'Electricity', detail: 'Eko Electric, prepaid', amount: naira(-45_000), at: on(4, 8, 15), status: 'successful', service: 'electricity' },
  { id: 'b7', title: 'Lekki Fashion Hub', detail: 'Transfer received', amount: naira(410_000), at: on(6, 12, 30), status: 'successful', party: lekki, note: 'Invoice 0137' },
  { id: 'b8', title: 'Mainland Fabrics Ltd', detail: 'Transfer to Zenith Bank', amount: naira(-320_000), at: lastMonth(18, 10, 40), status: 'successful', party: mainland, fee: naira(50) },
  { id: 'b9', title: 'Kemi Adewale', detail: 'Transfer to Moniepoint', amount: naira(-85_000), at: lastMonth(26, 16, 0), status: 'successful', party: kemi, fee: naira(50), note: 'Salary' },
  { id: 'b10', title: 'Lekki Fashion Hub', detail: 'Transfer received', amount: naira(655_000), at: lastMonth(11, 13, 12), status: 'successful', party: lekki },
]);

const day = 86_400_000;

export const escrows: Escrow[] = [
  {
    id: 'e1',
    item: 'Ankara fabric',
    vendor: { name: 'Sade Balogun', bank: 'Moniepoint', account: '8051447219' },
    amount: naira(28_000),
    deliverBy: dayStart(1),
    status: 'sent',
    times: { paid: on(2, 12, 5), sent: on(1, 10, 30) },
    transactionId: 'h20',
  },
];

/** Orders that buyers placed with the business. */
export const sales: Sale[] = [
  {
    id: 's1',
    item: 'Leather handbag',
    buyer: 'Amaka Obi',
    address: '14 Bode Thomas, Surulere',
    amount: naira(45_000),
    deliverBy: dayStart(2),
    status: 'paid',
    times: { paid: ago(95) },
  },
  {
    id: 's2',
    item: 'Ankara gown',
    buyer: 'Ibrahim Danjuma',
    address: '7 Aminu Kano, Abuja',
    amount: naira(32_000),
    deliverBy: dayStart(1),
    status: 'sent',
    times: { paid: on(2, 9, 40), sent: on(1, 11, 15) },
  },
  {
    id: 's3',
    item: 'Men\'s sandals',
    buyer: 'Yetunde Cole',
    address: '22 Ring Road, Ibadan',
    amount: naira(18_500),
    deliverBy: dayStart(-1),
    status: 'problem',
    reason: 'Wrong or damaged goods',
    times: { paid: on(5, 10, 5), sent: on(4, 13, 20), problem: on(1, 18, 45) },
  },
];

export const locks: Lock[] = [
  {
    id: 'l1',
    name: 'Next year rent',
    amount: naira(150_000),
    interest: naira(9_041),
    startedAt: Date.now() - 70 * day,
    until: Date.now() + 130 * day,
  },
];

/** People in the order they get paid. Null is an open place. */
const places = (...names: (string | null)[]) => names.map((name) => (name ? { name } : {}));

export const circles: AjoCircle[] = [
  {
    id: 'office',
    name: 'Office circle',
    amount: naira(25_000),
    every: 'month',
    members: ['Tunde Bello', 'Ngozi Eze', 'Kunle Lawal', 'You', 'Halima Musa', 'Sade Balogun'].map(
      (name) => ({ name, you: name === 'You' }),
    ),
    round: 5,
    paid: false,
    code: 'OFF-4821',
  },
  {
    id: 'family',
    name: 'Family circle',
    amount: naira(10_000),
    every: 'week',
    members: [
      'Mummy',
      'Emeka Okonkwo',
      'Aunty Ify',
      'Uche Okonkwo',
      'Chidi Okonkwo',
      'Uncle Obi',
      'You',
      'Amara Okonkwo',
    ].map((name) => ({ name, you: name === 'You' })),
    round: 6,
    paid: true,
    code: 'FAM-1960',
  },
  // Joined with a code.
  {
    id: 'sisters',
    name: 'Sisters savings',
    about: 'Old school friends',
    amount: naira(15_000),
    every: 'month',
    host: 'Halima Musa',
    members: places('Halima Musa', null, 'Amara Eze', null, 'Zainab Lawal'),
    round: 1,
    paid: false,
    code: 'SIS-2468',
  },
  // Public, so members show by first name and one letter.
  {
    id: 'traders',
    name: 'Balogun market traders',
    about: 'Traders saving for new stock',
    amount: naira(20_000),
    every: 'week',
    open: true,
    host: 'Kunle L.',
    members: places('Ngozi E.', 'Segun O.', null, 'Fatima I.', 'Uche N.', null, null, 'Kunle L.'),
    round: 1,
    paid: false,
    code: 'BAL-7310',
  },
  {
    id: 'rent',
    name: 'Rent savers Lagos',
    about: 'Get your rent money in one go',
    amount: naira(50_000),
    every: 'month',
    open: true,
    host: 'Ifeoma O.',
    members: places('Tunde B.', null, 'Sade B.', 'Emeka N.', 'Zainab L.', null, 'Chidi A.', 'Halima D.', 'Bola S.', 'Ifeoma O.'),
    round: 1,
    paid: false,
    code: 'REN-5528',
  },
  {
    id: 'students',
    name: 'Campus savers',
    about: 'Small money for students',
    amount: naira(2_000),
    every: 'week',
    open: true,
    host: 'David A.',
    members: places('Joy O.', null, null, 'Musa T.', null, 'David A.'),
    round: 1,
    paid: false,
    code: 'CAM-1204',
  },
  {
    id: 'food',
    name: 'Foodstuff group',
    about: 'Buy food in bulk when it is your turn',
    amount: naira(10_000),
    every: 'month',
    open: true,
    host: 'Bisi A.',
    members: places('Rita U.', 'Kemi A.', 'Ibrahim D.', null, 'Bisi A.'),
    round: 1,
    paid: false,
    code: 'FOO-3391',
  },
  {
    id: 'drivers',
    name: 'Riders and drivers',
    about: 'For repairs, tyres and papers',
    amount: naira(5_000),
    every: 'week',
    open: true,
    host: 'Sunday E.',
    members: places('Abdul K.', null, 'Femi J.', null, 'Peter N.', null, 'Sunday E.'),
    round: 1,
    paid: false,
    code: 'RID-8842',
  },
];

/** Made-up prices that wander up to today's price. */
const prices = (now: number, change: number) =>
  Array.from({ length: 12 }, (_, i) =>
    Math.round(naira(now) * (1 - ((11 - i) / 11) * change + (i === 11 ? 0 : Math.sin(i * 2.1) * 0.015))),
  );

const stock = (
  ticker: string,
  name: string,
  about: string,
  price: number,
  change: number,
  units = 0,
): Stock => ({ ticker, name, about, price: naira(price), history: prices(price, change), units });

export const stocks: Stock[] = [
  stock('MTNN', 'MTN Nigeria', 'Phone and internet', 493.75, 0.08, 40),
  stock('DANGCEM', 'Dangote Cement', 'Building materials', 612.4, -0.04),
  stock('GTCO', 'GTCO', 'Banking', 92.35, 0.11, 150),
  stock('ZENITHBANK', 'Zenith Bank', 'Banking', 68.9, 0.05),
  stock('NESTLE', 'Nestle Nigeria', 'Food and drinks', 1_840, -0.07),
  stock('SEPLAT', 'Seplat Energy', 'Oil and gas', 5_420.5, 0.13),
];

export const limits: BudgetLimits = {
  phone: naira(8_000),
  home: naira(38_000),
  travel: naira(100_000),
};

/** Spending in the four months before last month. */
export const olderSpending = [142_300, 118_750, 167_900, 96_400].map(naira);
export const businessOlderSpending = [388_000, 412_500, 295_000, 467_200].map(naira);

export const autoPayments: AutoPayment[] = [
  {
    id: 'a1',
    every: 'week',
    nextAt: firstRun('week'),
    paused: false,
    paidIds: ['h1'],
    order: {
      title: 'Airtime',
      detail: 'MTN 08035550142',
      service: 'airtime',
      direction: 'out',
      amount: naira(2_000),
      fee: 0,
      lines: [
        { label: 'Network', value: 'MTN' },
        { label: 'Phone number', value: '08035550142' },
      ],
      done: { title: 'Airtime sent', body: '' },
    },
  },
  {
    id: 'a2',
    every: 'month',
    nextAt: firstRun('month'),
    paused: false,
    paidIds: ['h15'],
    order: {
      title: bisi.name,
      detail: `Transfer to ${bisi.bank}`,
      party: bisi,
      direction: 'out',
      amount: naira(25_000),
      fee: naira(25),
      lines: [],
      done: { title: 'Money sent', body: '' },
    },
  },
];

/** Made-up Bybit account and prices. */
export const trader: Trader = {
  connected: false,
  running: false,
  usdt: 250_00,
  approval: false,
};

const HOUR = 3_600_000;
const botOrder = (
  hoursAgo: number,
  amount: number,
  person: Party,
  status: BotOrder['status'],
  reason?: string,
): BotOrder => {
  const at = Date.now() - hoursAgo * HOUR;
  const price = naira(1_445);
  const paid = status === 'completed' || status === 'awaiting';
  return {
    id: `20${String(at).slice(1)}${String(amount).padStart(6, '0')}`,
    amount: naira(amount),
    usdt: Math.floor((naira(amount) * 100) / price),
    price,
    at,
    status,
    reason,
    person,
    paidAt: paid ? at + 90_000 : undefined,
    code: paid ? `TRF-${String(at).slice(-8)}` : undefined,
  };
};
const person = (name: string, bank: string, account: string): Party => ({ name, bank, account });

/** Bybit orders from before the app was opened, newest first. */
export const botOrders: BotOrder[] = [
  botOrder(0.4, 18_500, person('Kunle Ogunleye', 'OPay', '8031120000'), 'failed', 'No account found with this number.'),
  botOrder(2, 42_000, person('Zainab Lawal', 'First Bank', '3087714520'), 'failed', 'The bank did not answer. No money left your account.'),
  botOrder(26, 35_000, person('Emeka Nwosu', 'Moniepoint', '6120983347'), 'awaiting', 'The seller is late. You can appeal on Bybit.'),
  botOrder(29, 60_000, person('Halima Musa', 'GTBank', '0223318940'), 'completed'),
  botOrder(33, 25_000, person('Uche Eze', 'Access Bank', '0761128835'), 'completed'),
  botOrder(52, 48_000, person('Sade Danjuma', 'Kuda', '2011740936'), 'completed'),
  botOrder(55, 15_000, person('Segun Balogun', 'UBA', '2093345817'), 'cancelled', 'The seller cancelled on Bybit.'),
  botOrder(77, 72_500, person('Ifeoma Okoro', 'Zenith Bank', '2118840673'), 'completed'),
  botOrder(101, 90_000, person('Fatima Ibrahim', 'PalmPay', '9034417752'), 'completed'),
  botOrder(127, 31_000, person('Ngozi Effiong', 'FCMB', '4471920386'), 'completed'),
  botOrder(198, 54_000, person('Kunle Musa', 'Wema Bank', '0128857341'), 'completed'),
  botOrder(262, 66_000, person('Halima Eze', 'Sterling Bank', '0067713925'), 'completed'),
  botOrder(410, 40_000, person('Uche Lawal', 'Fidelity Bank', '6237718845'), 'completed'),
];

export const profile: Profile = {
  name: 'Adaeze Okonkwo',
  phone: '0803 *** 0142',
  tier: 2,
  frozen: false,
};

export const devices: Device[] = [
  { id: 'this', name: 'This phone', detail: 'Using it now', current: true },
  { id: 'old', name: 'Tecno Spark 10', detail: 'Lagos, 12 days ago', current: false },
];

export const cards: BankCard[] = [
  {
    id: 'c1',
    kind: 'virtual',
    name: 'Online shopping',
    last4: '4821',
    expires: '09/29',
    status: 'active',
    dayLimit: naira(100_000),
    spentToday: naira(12_400),
    online: true,
    abroad: false,
    atm: false,
  },
  {
    id: 'c2',
    kind: 'physical',
    name: 'Everyday card',
    last4: '7736',
    expires: '03/28',
    status: 'active',
    dayLimit: naira(200_000),
    spentToday: 0,
    online: true,
    abroad: false,
    atm: true,
  },
];

export const messages: ChatMessage[] = [
  {
    id: 'm1',
    from: 'us',
    text: 'Hello Adaeze. How can we help you today?',
    at: Date.now(),
  },
];

export const disputes: Dispute[] = [
  {
    id: 'd1',
    reference: 'DR-5521',
    transactionId: 'h10',
    title: 'International payment',
    amount: naira(-60_000),
    reason: 'The money did not arrive',
    status: 'checking',
    times: { received: on(3, 10, 5), checking: on(3, 14, 40) },
  },
  {
    id: 'd2',
    reference: 'DR-4870',
    transactionId: 'h15',
    title: 'Bisi Adeyemi',
    amount: naira(-25_000),
    reason: 'The money did not arrive',
    status: 'resolved',
    times: {
      received: lastMonth(21, 16, 0),
      checking: lastMonth(21, 17, 30),
      resolved: lastMonth(22, 9, 15),
    },
    outcome: 'GTBank told us the money reached Bisi Adeyemi on the same day.',
  },
];

export const friends: Friend[] = [
  { name: 'Halima Musa', at: on(2, 11, 20), status: 'ready' },
  { name: 'Kunle Lawal', at: on(5, 15, 45), status: 'ready' },
  { name: 'Ngozi Eze', at: on(6, 9, 10), status: 'joined' },
  { name: 'Tunde Bello', at: lastMonth(12, 13, 0), status: 'paid' },
];

export const notices: Notice[] = [
  { id: 'n1', kind: 'money', title: 'Money received', body: 'Chinedu Okafor sent you \u20A645,000.', at: ago(190), read: false },
  { id: 'n2', kind: 'reward', title: 'You have a reward', body: 'Halima Musa joined with your code.', at: on(2, 11, 20), read: false },
  { id: 'n3', kind: 'help', title: 'We are checking your report', body: 'International payment, DR-5521.', at: on(3, 14, 40), read: true },
  { id: 'n4', kind: 'safety', title: 'New phone logged in', body: 'Tecno Spark 10, Lagos. If this was not you, open Security.', at: on(12, 8, 30), read: true },
];
