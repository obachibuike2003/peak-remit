import { onlineManager } from '@tanstack/react-query';
import * as Network from 'expo-network';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

// Browsers are covered by TanStack Query. Phones need to be told how to listen.
if (Platform.OS !== 'web') {
  onlineManager.setEventListener((setOnline) => {
    const tell = (state: Network.NetworkState) => setOnline(state.isConnected !== false);
    Network.getNetworkStateAsync().then(tell).catch(() => undefined);
    const listener = Network.addNetworkStateListener(tell);
    return () => listener.remove();
  });
}

/** False when the phone has no connection. */
export const useOnline = () =>
  useSyncExternalStore(
    (notify) => onlineManager.subscribe(notify),
    () => onlineManager.isOnline(),
    () => true,
  );
