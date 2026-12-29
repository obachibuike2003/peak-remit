import { type Kobo } from '@/utils/money';

export type PaymentStatus = 'successful' | 'pending' | 'failed' | 'reversed';

export type AccountKind = 'personal' | 'business';

export interface Account {
  kind: AccountKind;
  firstName: string;
  /** Name on the account, for receipts and statements. */
  name: string;
  accountNumber: string;
  bankName: string;
  balance: Kobo;
}

export type GoalKind = 'travel' | 'home' | 'education' | 'other';

export interface Goal {
  id: string;
  name: string;
  note: string;
  kind: GoalKind;
  saved: Kobo;
  target: Kobo;
  timeLeft: string;
  /** Growth in whole percent since `growthSince`. */
  growth: number;
  growthSince: string;
  monthly: MonthAmount[];
  auto?: AutoSave;
}

export interface MonthAmount {
  month: string;
  amount: Kobo;
}

export type Every = 'day' | 'week' | 'month';

export interface AutoSave {
  amount: Kobo;
  every: Every;
}

/** Saves a part of each payment. */
export interface SpendSave {
  on: boolean;
  percent: number;
  saved: Kobo;
}

/** Money that cannot be touched until a date. */
export interface Lock {
  id: string;
  name: string;
  amount: Kobo;
  /** Paid on top when the lock ends. */
  interest: Kobo;
  startedAt: number;
  until: number;
}

/** A group that saves in turns. Each round, one member takes everything. */
export interface AjoCircle {
  id: string;
  name: string;
  amount: Kobo;
  every: 'week' | 'month';
  /** In the order they get paid. No name means the place is still open. */
  members: { name?: string; you?: boolean }[];
  /** Current round, from 1. */
  round: number;
  /** You have paid for this round. */
  paid: boolean;
  /** For inviting others. */
  code: string;
  /** Public: it is in the list and anyone with an ID check can join. */
  open?: boolean;
  /** Who started it. */
  host?: string;
  about?: string;
}

export interface Stock {
  ticker: string;
  name: string;
  about: string;
  price: Kobo;
  /** Closing prices, oldest first. The last one is today's price. */
  history: Kobo[];
  /** How many the person owns. */
  units: number;
}

export interface Plan {
  id: string;
  name: string;
  detail: string;
  price: Kobo;
}

export interface Flight {
  id: string;
  airline: string;
  leaves: string;
  lands: string;
  /** For one person. */
  price: Kobo;
}

export interface Country {
  name: string;
  currency: string;
  symbol: string;
  /** Kobo for one unit of their money. */
  rate: Kobo;
}

export type BudgetId =
  | 'transfers'
  | 'phone'
  | 'home'
  | 'travel'
  | 'education'
  | 'ajo'
  | 'stocks'
  | 'international'
  | 'betting'
  | 'shopping';

export type BudgetLimits = Partial<Record<BudgetId, Kobo>>;

export interface Line {
  label: string;
  value: string;
}

/** What a payment changes besides the balance, once it is successful. */
export type Effect =
  | { kind: 'goal'; id: string }
  | { kind: 'escrow'; item: string; vendor: Party; deliverBy: number }
  | { kind: 'lock'; name: string; until: number; interest: Kobo }
  | { kind: 'ajo'; id: string }
  | { kind: 'stock'; ticker: string; units: number }
  /** A new card. `replaces` stops the old one at once. */
  | { kind: 'card'; card: CardKind; name: string; replaces?: string }
  /** Money leaving the Spend and save pot. */
  | { kind: 'spend-save' }
  /** Invite rewards moving to the main balance. */
  | { kind: 'reward' }
  | { kind: 'codes'; label: string; count: number; digits: number };

/** Anything paid for besides a bank transfer. Built by a form, checked on the review page. */
export interface Order {
  title: string;
  detail: string;
  /** Transfers have none. */
  service?: ServiceId;
  /** The other person, for transfers. */
  party?: Party;
  /** "in" moves money back to the main balance, such as selling shares. */
  direction: 'in' | 'out';
  amount: Kobo;
  /** Always 0 for "in". */
  fee: Kobo;
  /** Shown on the review page, the details and the receipt. */
  lines: Line[];
  /** Words for the result page when it works. */
  done: { title: string; body: string };
  effect?: Effect;
}

/** A payment that repeats. The person approved it with their PIN when it was made. */
export interface AutoPayment {
  id: string;
  order: Order;
  every: Every;
  nextAt: number;
  paused: boolean;
  /** Ids of the transactions made so far, latest first. */
  paidIds: string[];
}

export interface Trader {
  connected: boolean;
  running: boolean;
  /** USDT in hundredths, so 250.00 is 25000. */
  usdt: number;
  /** On: new orders wait for the owner. Off: the bot pays by itself. */
  approval: boolean;
}

/**
 * approval: waits for the owner. processing: being paid now. awaiting: paid, but the seller has
 * not released the USDT. failed: not paid, and the owner must fix or reject it.
 */
export type BotOrderStatus =
  | 'approval'
  | 'processing'
  | 'awaiting'
  | 'completed'
  | 'failed'
  | 'cancelled';

/** One order to buy USDT on Bybit P2P. The bot only buys. */
export interface BotOrder {
  id: string;
  amount: Kobo;
  /** USDT in hundredths. */
  usdt: number;
  price: Kobo;
  at: number;
  status: BotOrderStatus;
  /** Why it failed or stopped. */
  reason?: string;
  /** The seller, who gets the naira. */
  person: Party;
  /** When the naira moved. Missing means it has not moved. */
  paidAt?: number;
  /** Bank code of the transfer. */
  code?: string;
  /** Demo only: when the seller will release the USDT. */
  releaseAt?: number;
}

export interface OrderRequest {
  order: Order;
  /** The same id never pays twice. */
  requestId: string;
  /** Demo only: which result to act out. */
  outcome: PaymentStatus;
}

export type ServiceId =
  | 'airtime'
  | 'data'
  | 'flights'
  | 'ajo'
  | 'education'
  | 'stocks'
  | 'international'
  | 'electricity'
  | 'betting'
  | 'escrow'
  | 'tv'
  | 'savings'
  | 'autopay'
  | 'cards'
  | 'usdt'
  | 'locked-savings'
  | 'budget'
  | 'invite'
  | 'spend-save';

/** Someone's bank account. */
export interface Party {
  name: string;
  bank: string;
  account: string;
}

export interface TransferRequest {
  /** The same id never sends money twice. */
  requestId: string;
  to: Party;
  amount: Kobo;
  note: string;
  /** Demo only: which result to act out. */
  outcome: PaymentStatus;
}

export interface Transaction {
  id: string;
  title: string;
  detail: string;
  /** Positive is money in, negative is money out. */
  amount: Kobo;
  /** When it happened, in milliseconds. */
  at: number;
  reference: string;
  /** What it was for. Transfers have none. */
  service?: ServiceId;
  goalId?: string;
  /** What Spend and save put aside because of this payment. */
  saved?: Kobo;
  /** Extra details, such as the meter number. */
  lines?: Line[];
  /** Things to copy, such as an electricity token. */
  codes?: Line[];
  status: PaymentStatus;
  fee?: Kobo;
  note?: string;
  /** The other person, for transfers. */
  party?: Party;
}

/**
 * paid: we hold the money and the vendor has not sent the goods yet.
 * sent: the goods are on the way. problem: the money stays held while our team checks.
 * released: the vendor has the money. refunded: the buyer has it back.
 */
export type EscrowStatus = 'paid' | 'sent' | 'problem' | 'released' | 'refunded';

/** Goods paid for on delivery. We hold the money until the buyer says they came. */
export interface Escrow {
  id: string;
  item: string;
  vendor: Party;
  amount: Kobo;
  /** The day the vendor promised. */
  deliverBy: number;
  status: EscrowStatus;
  /** When each step was reached. */
  times: Partial<Record<EscrowStatus, number>>;
  /** The payment that put the money aside. */
  transactionId: string;
  /** What the buyer said went wrong. */
  reason?: string;
}

export type CardKind = 'virtual' | 'physical';

/** A debit card. Only the last 4 digits are ever kept. */
export interface BankCard {
  id: string;
  kind: CardKind;
  /** What the person calls it. */
  name: string;
  last4: string;
  /** "09/29" */
  expires: string;
  /** coming: a physical card that has not arrived yet. */
  status: 'active' | 'frozen' | 'coming';
  arrives?: number;
  dayLimit: Kobo;
  spentToday: Kobo;
  online: boolean;
  abroad: boolean;
  /** Physical cards only. */
  atm: boolean;
}

export type CardSetting = 'online' | 'abroad' | 'atm';

export interface ChatMessage {
  id: string;
  from: 'you' | 'us';
  text: string;
  at: number;
}

export type DisputeStatus = 'received' | 'checking' | 'resolved';

/** A payment the person reported. */
export interface Dispute {
  id: string;
  reference: string;
  transactionId: string;
  title: string;
  amount: Kobo;
  reason: string;
  note?: string;
  status: DisputeStatus;
  /** When each step was reached. */
  times: Partial<Record<DisputeStatus, number>>;
  /** How it ended. */
  outcome?: string;
}

export interface Friend {
  name: string;
  at: number;
  /** joined: has an account but no payment yet. ready: reward to collect. paid: collected. */
  status: 'joined' | 'ready' | 'paid';
}

export interface Rewards {
  code: string;
  friends: Friend[];
  /** Not collected yet. */
  ready: Kobo;
  collected: Kobo;
}

/** Personal accounts stop at 3. Business accounts go up to 5. */
export type Tier = 1 | 2 | 3 | 4 | 5;

/** What the business has told us. CAC and tax numbers are never kept. */
export interface BusinessDetails {
  tier: Tier;
  name?: string;
  type?: string;
  work?: string;
  address?: string;
  owner?: string;
  /** Percent of the business. */
  share?: number;
}

export interface Profile {
  name: string;
  /** Partly hidden. */
  phone: string;
  /** The level of the open account. */
  tier: Tier;
  /** No money can leave while this is on. */
  frozen: boolean;
}

/** The same kind of order, seen by the vendor. */
export interface Sale extends Pick<Escrow, 'id' | 'item' | 'amount' | 'deliverBy' | 'status' | 'times' | 'reason'> {
  buyer: string;
  address: string;
}

export interface Device {
  id: string;
  name: string;
  detail: string;
  current: boolean;
}

export interface Notice {
  id: string;
  kind: 'money' | 'card' | 'help' | 'reward' | 'safety' | 'escrow' | 'sale' | 'business' | 'ajo';
  title: string;
  body: string;
  at: number;
  read: boolean;
}
