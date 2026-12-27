import { useWatch } from 'react-hook-form';
import { z } from 'zod';

import { DemoNote } from '@/components/demo-note';
import { FormChips, FormInput, FormList } from '@/components/form-fields';
import { NameCheck } from '@/components/name-check';
import { OrderScreen } from '@/components/order-screen';
import { LoadError, Skeleton, Text } from '@/components/ui';
import { useOrderForm } from '@/hooks/use-order-form';
import { UserError } from '@/services/errors';
import { TV_PROVIDERS, type TvProvider } from '@/services/products';
import { useCustomer, useTvPlans } from '@/services/queries';
import { type Order } from '@/services/types';
import { radius } from '@/theme';
import { formatNaira } from '@/utils/money';
import { digitsText, onlyDigits, pick } from '@/utils/schema';

const schema = z.object({
  provider: z.string(),
  card: digitsText(10, 'card number'),
  plan: pick('Choose a plan'),
});

const PROVIDERS = TV_PROVIDERS.map((value) => ({ value, label: value }));

export default function TvScreen() {
  const form = useOrderForm(schema, { provider: 'DStv', card: '', plan: '' });
  const [provider, card] = useWatch({ control: form.control, name: ['provider', 'card'] });
  const plans = useTvPlans(provider as TvProvider);
  const customer = useCustomer(provider, card, 10);

  const toOrder = ({ provider, card, plan }: z.infer<typeof schema>): Order => {
    const chosen = plans.data?.find((p) => p.id === plan);
    if (!chosen) throw new UserError('Choose a plan');
    if (!customer.data) throw new UserError('Wait for the name check, then continue.');
    return {
      title: 'Cable TV',
      detail: `${provider} ${chosen.name}`,
      service: 'tv',
      direction: 'out',
      amount: chosen.price,
      fee: 0,
      lines: [
        { label: 'Plan', value: `${provider} ${chosen.name}` },
        { label: 'Card number', value: card },
        { label: 'Card name', value: customer.data },
        { label: 'Lasts', value: chosen.detail },
      ],
      done: {
        title: 'TV plan renewed',
        body: `${provider} ${chosen.name} is on for ${chosen.detail}. Leave your decoder on.`,
      },
    };
  };

  return (
    <OrderScreen
      title="Cable TV"
      body="Renew your TV plan."
      form={form} toOrder={toOrder}
      disabled={customer.isError}>
      <FormChips control={form.control} name="provider" label="TV company" options={PROVIDERS} />
      <FormInput
        control={form.control}
        name="card"
        clean={onlyDigits(10)}
        label="Smart card or IUC number"
        placeholder="10 digits"
        keyboardType="number-pad"
        autoComplete="off"
      />
      <NameCheck
        check={customer}
        idle={
          <DemoNote
            text="Demo: the names are made up."
            action={{ label: 'Fill it in', onPress: () => form.setValue('card', '7035218846') }}
          />
        }
      />
      <Text variant="heading" accessibilityRole="header">
        {provider} plans
      </Text>
      {plans.isError ? (
        <LoadError what="the plans" onRetry={plans.refetch} />
      ) : !plans.data ? (
        <Skeleton height={260} round={radius.card} />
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
