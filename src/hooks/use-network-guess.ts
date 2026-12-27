import { useEffect } from 'react';

import { type Network } from '@/services/products';
import { cleanPhone, networkOf } from '@/utils/phone';

/** Picks the network when the first four digits change. A later tap on another network stays. */
export function useNetworkGuess(phone: string, onGuess: (network: Network) => void) {
  const guess = networkOf(cleanPhone(phone));
  useEffect(() => {
    if (guess) onGuess(guess);
    // Only a new guess matters, not a new function.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guess]);
}
