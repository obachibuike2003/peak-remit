import { useWatch } from 'react-hook-form';
import { z } from 'zod';

import { DemoNote } from '@/components/demo-note';
import { FormList } from '@/components/form-fields';
import { NetworkFields } from '@/components/network-fields';
import { OrderScreen } from '@/components/order-screen';
import { LoadError, Skeleton, Text } from '@/components/ui';
import { useNetworkGuess } from '@/hooks/use-network-guess';
import { useOrderForm } from '@/hooks/use-order-form';
import { UserError } from '@/services/errors';
import { type Network } from '@/services/products';
import { useDataPlans } from '@/services/queries';
import { type Order } from '@/services/types';
import { radius } from '@/theme';
import { formatNaira } from '@/utils/money';
import { cleanPhone } from '@/utils/phone';
import { phoneText, pick } from '@/utils/schema';

const schema = z.object({ phone: phoneText, network: z.string(), plan: pick('Choose a data plan') });

export default function DataScreen() {
  const form = useOrderForm(schema, { phone: '', network: 'MTN', plan: '' });
  const [phone, network] = useWatch({ control: form.control, name: ['phone', 'network'] });
  const plans = useDataPlans(network as Network);
  useNetworkGuess(phone, (guess) => {
    form.setValue('network', guess);
  });

  const toOrder = ({ phone, network, plan }: z.infer<typeof schema>): Order => {
    const chosen = plans.data?.find((p) => p.id === plan);
    if (!chosen) throw new UserError('Choose a data plan');
    const number = cleanPhone(phone);
    return {
      title: 'Data',
      detail: `${network} ${chosen.name}, ${chosen.detail}`,
      service: 'data',
      direction: 'out',
      amount: chosen.price,
      fee: 0,
      lines: [
        { label: 'Network', value: network },
        { label: 'Phone number', value: number },
        { label: 'Plan', value: `${chosen.name}, ${chosen.detail}` },
      ],
      done: { title: 'Data sent', body: `${chosen.name} is on ${number}. It lasts ${chosen.detail}.` },
    };
  };

  return (
    <OrderScreen title="Buy data" body="For any network in Nigeria." form={form} toOrder={toOrder}>
      <NetworkFields control={form.control} phone="phone" network="network" />
      <DemoNote
        text="Demo: no real data is sent."
        action={{ label: 'Fill it in', onPress: () => form.setValue('phone', '08035550142') }}
      />
      <Text variant="heading" accessibilityRole="header">
        {network} plans
      </Text>
      {plans.isError ? (
        <LoadError what="the plans" onRetry={plans.refetch} />
      ) : !plans.data ? (
        <Skeleton height={360} round={radius.card} />
      ) : (
        <FormList
          control={form.control}
          name="plan"
          choices={plans.data.map((p) => ({
            id: p.id,
            title: p.name,
            detail: p.detail,
            side: formatNaira(p.price, { trimZeros: true }),
          }))}
        />
      )}
    </OrderScreen>
  );
}
