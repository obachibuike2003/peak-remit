/**
 * The USDT bot. Everything is acted out: nothing here talks to Bybit.
 *
 * Going live needs a server. The real API key must be sent once to that server, kept there
 * encrypted, and never saved in the app. The server watches for orders, signs calls to Bybit and
 * asks the bank to move naira. These functions would then call that server.
 */
import { formatNaira, type Kobo } from '@/utils/money';

import { bank } from './bank';
import { errorMessage, UserError } from './errors';
import { madeUpName, records, reply } from './records';
import { type BotOrder, type Party, type Trader } from './types';

/** The only key this app accepts, so nobody can hand over a real one. */
export const DEMO_KEY = { key: 'DEMO-KEY-1234', secret: 'DEMO-SECRET-5678' };

/** Size of a demo order. On the real thing this comes from the Bybit order. */
const DEMO_AMOUNT: Kobo = 20_000_00;

/** "250.00" from hundredths. */
export const formatUsdt = (units: number) =>
  `${String(Math.floor(units / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${String(units % 100).padStart(2, '0')}`;

const change = (next: Partial<Trader>) => {
  records.trader = { ...records.trader, ...next };
};

const changeOrder = (id: string, next: Partial<BotOrder>) => {
  records.botOrders = records.botOrders.map((o) => (o.id === id ? { ...o, ...next } : o));
};

/** Demo only: sellers release the USDT a few seconds after they are paid. */
function release() {
  const now = Date.now();
  for (const o of records.botOrders) {
    if (o.status !== 'awaiting' || !o.releaseAt || o.releaseAt > now) continue;
    changeOrder(o.id, { status: 'completed', releaseAt: undefined });
    change({ usdt: records.trader.usdt + o.usdt });
  }
}

/** Moves the naira for one order. The order id is the request id, so it can never pay twice. */
async function settle(order: BotOrder, person: Party = order.person) {
  const before = order.status;
  changeOrder(order.id, { status: 'processing', person, reason: undefined });
  try {
    const paid = await bank.pay({
      requestId: order.id,
      outcome: 'successful',
      order: {
        title: 'Bought USDT',
        detail: `${formatUsdt(order.usdt)} USDT by Bot`,
        service: 'usdt',
        direction: 'out',
        amount: order.amount,
        fee: 0,
        party: person,
        lines: [
          { label: 'USDT', value: formatUsdt(order.usdt) },
          { label: 'Price of 1 USDT', value: formatNaira(order.price) },
          { label: 'Seller', value: person.name },
          { label: 'Bybit order', value: order.id },
          { label: 'Place', value: 'Bybit P2P (demo)' },
        ],
        done: { title: '', body: '' },
      },
    });
    changeOrder(order.id, {
      status: 'awaiting',
      paidAt: paid.at,
      code: `TRF-${String(paid.at).slice(-8)}`,
      releaseAt: paid.at + 8000,
    });
    return paid;
  } catch (error) {
    changeOrder(order.id, {
      status: before === 'approval' ? 'approval' : 'failed',
      person: order.person,
      reason: errorMessage(error),
    });
    throw error;
  }
}

const find = (id: string, allowed: BotOrder['status']) => {
  const order = records.botOrders.find((o) => o.id === id);
  if (order?.status !== allowed) throw new UserError('This order has already been handled.');
  return order;
};

export const trader = {
  get(): Promise<Trader> {
    release();
    return reply(records.trader, 300);
  },

  /** The key is compared and dropped. It is never saved. */
  async connect(key: string, secret: string) {
    await reply(null, 1200);
    if (key !== DEMO_KEY.key || secret !== DEMO_KEY.secret) {
      throw new UserError('This demo only takes the demo key. Never type your real key here.');
    }
    change({ connected: true, running: false });
  },
  async disconnect() {
    await reply(null, 500);
    change({ connected: false, running: false });
  },

  /** The PIN is checked before this. Prices and limits are set on Bybit, not here. */
  async start() {
    await reply(null, 900);
    if (!records.trader.connected) throw new UserError('Connect Bybit first.');
    change({ running: true });
    return { id: 'bot' };
  },
  async stop() {
    await reply(null, 300);
    change({ running: false });
  },

  /** Newest first. */
  async getOrders(): Promise<BotOrder[]> {
    release();
    return reply([...records.botOrders], 300);
  },

  /** Turning it off pays everything that is waiting. An order that cannot be paid is marked failed. */
  async setApproval(approval: boolean) {
    await reply(null, 300);
    change({ approval });
    if (approval) return;
    for (const order of records.botOrders.filter((o) => o.status === 'approval')) {
      try {
        await settle(order);
      } catch (error) {
        changeOrder(order.id, { status: 'failed', reason: errorMessage(error) });
      }
    }
  },
  async approve(id: string) {
    return settle(find(id, 'approval'));
  },
  /** Pays a failed order, to new bank details if they were wrong. The PIN is checked before this. */
  fixAndPay: async (id: string, person: Party) => settle(find(id, 'failed'), person),
  async reject(id: string) {
    await reply(null, 400);
    const order = records.botOrders.find((o) => o.id === id);
    if (order?.status !== 'approval' && order?.status !== 'failed') {
      throw new UserError('This order has already been handled.');
    }
    changeOrder(id, { status: 'cancelled', reason: 'You chose not to pay.' });
  },

  /** Demo only: acts out a new order from Bybit. */
  async demoOrder(kind: 'buy' | 'failed') {
    const { running, approval } = records.trader;
    if (!running) throw new UserError('Start the bot first.');
    const at = Date.now();
    const price = 1_445_00;
    const digits = String(at);
    const order: BotOrder = {
      id: `20${digits.slice(1)}${digits.slice(-6)}`,
      amount: DEMO_AMOUNT,
      usdt: Math.floor((DEMO_AMOUNT * 100) / price),
      price,
      at,
      status: 'processing',
      person: {
        name: madeUpName(digits.slice(-4, -2)),
        bank: 'GTBank',
        account: `01${digits.slice(-8)}`,
      },
    };
    const add = (next: Partial<BotOrder>) => {
      records.botOrders = [{ ...order, ...next }, ...records.botOrders];
    };
    if (kind === 'failed') {
      await reply(null, 600);
      add({
        status: 'failed',
        person: { ...order.person, account: '0123450000' },
        reason: 'No account found with this number.',
      });
    } else if (approval) {
      await reply(null, 600);
      add({ status: 'approval' });
    } else {
      add({});
      await settle(order);
    }
  },
};
