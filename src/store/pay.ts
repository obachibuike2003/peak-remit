import { create } from 'zustand';

import { type Every, type Order, type PaymentStatus } from '@/services/types';
import { newId } from '@/utils/id';

interface Pay {
  order: Order | null;
  /** New for every payment, so tapping twice cannot pay twice. */
  requestId: string;
  outcome: PaymentStatus;
  /** Set when this payment will repeat. Empty for a normal one. */
  every: Every | null;
  start: (order: Order, every?: Every) => void;
  setEvery: (every: Every) => void;
  setOutcome: (outcome: PaymentStatus) => void;
  /** Same order, new payment. */
  retry: () => void;
}

/** The thing being paid for. Memory only. */
export const usePay = create<Pay>((set) => ({
  order: null,
  requestId: '',
  outcome: 'successful',
  every: null,
  start: (order, every) =>
    set({ order, every: every ?? null, requestId: newId(), outcome: 'successful' }),
  setEvery: (every) => set({ every }),
  setOutcome: (outcome) => set({ outcome }),
  retry: () => set({ requestId: newId(), outcome: 'successful' }),
}));
