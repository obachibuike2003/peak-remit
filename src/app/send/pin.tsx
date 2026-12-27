import { Redirect } from 'expo-router';

import { PinStep } from '@/components/pin-step';
import { bank } from '@/services/bank';
import { useTransfer } from '@/store/transfer';
import { formatNaira } from '@/utils/money';

/** Step 4: the PIN, then the transfer itself. */
export default function SendPinScreen() {
  const { to, amount, note, requestId, outcome } = useTransfer();
  if (!to || amount === 0) return <Redirect href="/send" />;
  return (
    <PinStep
      steps={4}
      body={`To send ${formatNaira(amount)} to ${to.name}.`}
      working="Sending your money"
      icon="paper-plane-outline"
      pay={() => bank.transfer({ requestId, to, amount, note, outcome })}
      result={(id) => ({ pathname: '/send/result', params: { id } })}
    />
  );
}
