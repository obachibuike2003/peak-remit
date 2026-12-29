import { create } from 'zustand';

import { type AccountKind } from '@/services/types';

interface Session {
  signedIn: boolean;
  /** The opening screen has played. It shows once each time the app starts. */
  opened: boolean;
  /** The one-time code was right, so the next sign up or reset steps are open. */
  codeChecked: boolean;
  /** Typed during sign up or log in. Memory only. */
  phone: string | null;
  /** The open account. The bot is for business only, and Ajo takes its tab on personal. */
  accountKind: AccountKind;
  setOpened: () => void;
  setCodeChecked: () => void;
  setPhone: (phone: string) => void;
  setAccountKind: (kind: AccountKind) => void;
  signIn: () => void;
  signOut: () => void;
}

/** Not saved, so the app always asks for the passcode after it restarts. */
export const useSession = create<Session>((set) => ({
  signedIn: false,
  opened: false,
  codeChecked: false,
  phone: null,
  accountKind: 'personal',
  setOpened: () => set({ opened: true }),
  setCodeChecked: () => set({ codeChecked: true }),
  setPhone: (phone) => set({ phone }),
  setAccountKind: (accountKind) => set({ accountKind }),
  signIn: () => set({ signedIn: true, codeChecked: false }),
  signOut: () => set({ signedIn: false, phone: null, accountKind: 'personal' }),
}));
