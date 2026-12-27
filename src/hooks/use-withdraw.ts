import { router } from 'expo-router';

import { bank } from '@/services/bank';
import { useTransfer } from '@/store/transfer';

/** Starts a transfer to the person's own account at another bank. */
export function useWithdraw() {
  const start = useTransfer((s) => s.start);
  return async () => {
    start(await bank.getLinkedAccount(), true);
    router.push('/send/amount');
  };
}
