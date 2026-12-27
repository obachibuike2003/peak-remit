import { Redirect } from 'expo-router';

import { PinStep } from '@/components/pin-step';
import { autopay } from '@/services/autopay';
import { bank } from '@/services/bank';
import { usePay } from '@/store/pay';
import { formatNaira } from '@/utils/money';

/** Step 3: the PIN, then the payment itself. */
export default function PayPinScreen() {
  const { order, requestId, outcome, every } = usePay();
  if (!order) return <Redirect href="/" />;
  const total = formatNaira(order.amount + order.fee);
  if (every) {
    return (
      <PinStep
        steps={3}
        body={`To pay ${total} every ${every}.`}
        working="Setting it up"
        icon="repeat-outline"
        pay={() => autopay.create(requestId, order, every)}
        result={(id) => `/autopay/${id}`}
      />
    );
  }
  return (
    <PinStep
      steps={3}
      body={
        order.direction === 'out'
          ? `To pay ${total} for ${order.title}.`
          : `To move ${total} to your main balance.`
      }
      working="Working on it"
      icon="wallet-outline"
      pay={() => bank.pay({ order, requestId, outcome })}
      result={(id) => ({ pathname: '/pay/result', params: { id } })}
    />
  );
}
