import { create } from 'zustand';

import { type Party } from '@/services/types';

interface BotDraft {
  /** A failed order with corrected bank details, waiting for the PIN. Memory only. */
  fix: { id: string; person: Party } | null;
  setFix: (fix: { id: string; person: Party }) => void;
}

export const useBotDraft = create<BotDraft>((set) => ({
  fix: null,
  setFix: (fix) => set({ fix }),
}));
