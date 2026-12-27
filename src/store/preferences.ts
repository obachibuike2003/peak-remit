import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { type ServiceId } from '@/services/types';

/** Seven icons plus "More" make two rows of four on Home. */
export const MAX_HOME_SERVICES = 7;

export const DEFAULT_HOME_SERVICES: ServiceId[] = [
  'airtime',
  'data',
  'flights',
  'ajo',
  'education',
  'stocks',
  'international',
];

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
