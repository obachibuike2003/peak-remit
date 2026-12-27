import { create } from 'zustand';

import { type Party, type PaymentStatus } from '@/services/types';
import { newId } from '@/utils/id';
import { type Kobo } from '@/utils/money';

interface Transfer {
  to: Party | null;
  /** Moving money to the person's own account at another bank. */
  withdrawal: boolean;
  amount: Kobo;
  fee: Kobo;
  note: string;
  /** New for every payment, so tapping twice cannot send twice. */
  requestId: string;
  outcome: PaymentStatus;
  start: (to: Party, withdrawal?: boolean) => void;
  setAmount: (amount: Kobo, fee: Kobo, note: string) => void;
  setOutcome: (outcome: PaymentStatus) => void;
  /** Same details, new payment. */
  retry: () => void;
}

/** The payment being made. Memory only. */
export const useTransfer = create<Transfer>((set) => ({
  to: null,
  withdrawal: false,
  amount: 0,
  fee: 0,
  note: '',
  requestId: '',
  outcome: 'successful',
  start: (to, withdrawal = false) =>
    set({ to, withdrawal, amount: 0, fee: 0, note: '', requestId: newId(), outcome: 'successful' }),
  setAmount: (amount, fee, note) => set({ amount, fee, note, requestId: newId() }),
  setOutcome: (outcome) => set({ outcome }),
  retry: () => set({ requestId: newId(), outcome: 'successful' }),
}));
