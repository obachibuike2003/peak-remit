import { useIsFocused } from 'expo-router';
import { type EffectCallback, useEffect } from 'react';

/**
 * Runs an effect while the screen is showing, and cleans up when it is hidden.
 * `useFocusEffect` misses the first screen after sign in, because that screen mounts
 * before the router marks it as focused. Wrap the effect in `useCallback`.
 */
export function useWhileFocused(effect: EffectCallback) {
  const focused = useIsFocused();
  useEffect(() => (focused ? effect() : undefined), [effect, focused]);
}
