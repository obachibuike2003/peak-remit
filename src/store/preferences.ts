import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { type ServiceId } from '@/services/types';

/** Eleven icons plus "More" make three rows of four on Home. */
export const MAX_HOME_SERVICES = 11;

export const DEFAULT_HOME_SERVICES: ServiceId[] = [
  'airtime',
  'data',
  'flights',
  'ajo',
  'education',
  'spend-save',
  'stocks',
  'international',
  'escrow',
  'electricity',
  'tv',
];

/** The icons Home started with before Spend and save was added. */
const FIRST_DEFAULT = 'airtime,data,flights,ajo,education,stocks,international';

/** Gives people who already use the app the new icon. Icons they picked themselves stay. */
function addSpendSave(picked: ServiceId[]): ServiceId[] {
  if (picked.join() === FIRST_DEFAULT) return DEFAULT_HOME_SERVICES;
  if (picked.includes('spend-save')) return picked;
  const place = picked.indexOf('education') + 1 || picked.length;
  return [...picked.slice(0, place), 'spend-save', ...picked.slice(place)];
}

export interface Alerts {
  money: boolean;
  bills: boolean;
  news: boolean;
}

interface Preferences {
  /** Off by default: the app is white and red. The switch is in Profile. */
  darkMode: boolean;
  /** Offer fingerprint or face at log in. */
  biometric: boolean;
  alerts: Alerts;
  balanceHidden: boolean;
  /** Someone has logged in on this phone before, so only the passcode is needed. */
  knownDevice: boolean;
  /** Icons on Home, in the order they were picked. */
  homeServices: ServiceId[];
  setKnownDevice: (known: boolean) => void;
  setDarkMode: (on: boolean) => void;
  setBiometric: (on: boolean) => void;
  setAlert: (name: keyof Alerts, on: boolean) => void;
  toggleBalance: () => void;
  toggleHomeService: (id: ServiceId) => void;
  resetHomeServices: () => void;
}

/** Display choices only, saved on the phone. Never put personal or payment details here. */
export const usePreferences = create<Preferences>()(
  persist(
    (set) => ({
      darkMode: false,
      biometric: true,
      alerts: { money: true, bills: true, news: false },
      balanceHidden: false,
      knownDevice: false,
      homeServices: DEFAULT_HOME_SERVICES,
      setKnownDevice: (knownDevice) => set({ knownDevice }),
      setDarkMode: (darkMode) => set({ darkMode }),
      setBiometric: (biometric) => set({ biometric }),
      setAlert: (name, on) => set((s) => ({ alerts: { ...s.alerts, [name]: on } })),
      toggleBalance: () => set((s) => ({ balanceHidden: !s.balanceHidden })),
      toggleHomeService: (id) =>
        set(({ homeServices }) => {
          if (homeServices.includes(id)) {
            return { homeServices: homeServices.filter((other) => other !== id) };
          }
          if (homeServices.length >= MAX_HOME_SERVICES) return {};
          return { homeServices: [...homeServices, id] };
        }),
      resetHomeServices: () => set({ homeServices: DEFAULT_HOME_SERVICES }),
    }),
    {
      name: 'peak-remit-preferences',
      version: 1,
      migrate: (old, version) => {
        const saved = old as Preferences;
        if (version > 0 || !saved.homeServices) return saved;
        return { ...saved, homeServices: addSpendSave(saved.homeServices) };
      },
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ alerts, balanceHidden, biometric, darkMode, homeServices, knownDevice }) => ({
        alerts,
        balanceHidden,
        biometric,
        darkMode,
        homeServices,
        knownDevice,
      }),
    },
  ),
);

/** False for a moment at start, until the saved choices are read from the phone. */
export const usePreferencesReady = () =>
  useSyncExternalStore(
    usePreferences.persist.onFinishHydration,
    usePreferences.persist.hasHydrated,
    () => false,
  );
