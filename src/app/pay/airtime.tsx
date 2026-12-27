import { useWatch } from 'react-hook-form';
import { z } from 'zod';

import { DemoNote } from '@/components/demo-note';
import { FormAmount } from '@/components/form-fields';
import { NetworkFields } from '@/components/network-fields';
import { OrderScreen } from '@/components/order-screen';
import { useNetworkGuess } from '@/hooks/use-network-guess';
import { useOrderForm } from '@/hooks/use-order-form';
import { type Order } from '@/services/types';
import { formatNaira, parseNaira } from '@/utils/money';
import { cleanPhone } from '@/utils/phone';
import { amountText, phoneText } from '@/utils/schema';

const schema = z.object({ phone: phoneText, network: z.string(), amount: amountText(50_00) });

export default function AirtimeScreen() {
  const form = useOrderForm(schema, { phone: '', network: 'MTN', amount: '' });
  const phone = useWatch({ control: form.control, name: 'phone' });
  useNetworkGuess(phone, (network) => form.setValue('network', network));

  const toOrder = ({ phone, network, amount }: z.infer<typeof schema>): Order => {
    const kobo = parseNaira(amount) ?? 0;
    const number = cleanPhone(phone);
    return {
      title: 'Airtime',
      detail: `${network} ${number}`,
      service: 'airtime',
      direction: 'out',
      amount: kobo,
      fee: 0,
      lines: [
        { label: 'Network', value: network },
        { label: 'Phone number', value: number },
      ],
      done: { title: 'Airtime sent', body: `${formatNaira(kobo)} airtime is on ${number}.` },
    };
  };

  return (
    <OrderScreen title="Buy airtime" body="Top up any Nigerian number." form={form} toOrder={toOrder}>
      <NetworkFields control={form.control} phone="phone" network="network" />
      <FormAmount
        control={form.control}
        name="amount"
        quick={['200', '500', '1,000', '2,000', '5,000']}
      />
      <DemoNote
        text="Demo: no real airtime is sent."
        action={{ label: 'Fill it in', onPress: () => form.setValue('phone', '08035550142') }}
      />
    </OrderScreen>
  );
}
