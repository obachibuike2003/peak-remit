import { useWatch } from 'react-hook-form';
import { z } from 'zod';

import { FormInput, FormList } from '@/components/form-fields';
import { OrderScreen } from '@/components/order-screen';
import { Text } from '@/components/ui';
import { useOrderForm } from '@/hooks/use-order-form';
import { CARD_PRICE } from '@/services/cards';
import { type Order } from '@/services/types';
import { formatNaira } from '@/utils/money';
import { nameText } from '@/utils/schema';

const schema = z.object({
  kind: z.enum(['virtual', 'physical']),
  name: nameText('Give your card a name'),
});

const CHOICES = [
  { id: 'virtual', title: 'Virtual card', detail: 'Ready now. Pay online.' },
  { id: 'physical', title: 'Physical card', detail: 'For shops, ATMs and online.' },
].map((c) => ({
  ...c,
  side: formatNaira(CARD_PRICE[c.id as keyof typeof CARD_PRICE], { trimZeros: true }),
}));

export default function NewCardScreen() {
  const form = useOrderForm(schema, { kind: 'virtual' as 'virtual' | 'physical', name: '' });
  const kind = useWatch({ control: form.control, name: 'kind' });

  const toOrder = ({ kind, name }: z.infer<typeof schema>): Order => {
    const virtual = kind === 'virtual';
    return {
      title: virtual ? 'Virtual card' : 'Physical card',
      detail: name,
      service: 'cards',
      direction: 'out',
      amount: CARD_PRICE[kind],
      fee: 0,
      lines: [
        { label: 'Card', value: virtual ? 'Virtual card' : 'Physical card' },
        { label: 'Card name', value: name },
        virtual
          ? { label: 'Ready', value: 'Right away' }
          : { label: 'Delivery', value: 'To your address, 5 days' },
      ],
      done: virtual
        ? { title: 'Your card is ready', body: 'Open Cards to see it.' }
        : { title: 'Your card is on the way', body: 'It should arrive in 5 days. Follow it in Cards.' },
      effect: { kind: 'card', card: kind, name },
    };
  };

  return (
    <OrderScreen title="Get a card" body="Choose the kind you need." form={form} toOrder={toOrder}>
      <FormList control={form.control} name="kind" choices={CHOICES} />
      <FormInput
        control={form.control}
        name="name"
        label="Card name"
        placeholder="Shopping, subscriptions"
        maxLength={20}
      />
      {kind === 'physical' ? (
        <Text variant="caption" color="textSecondary">
          We send it to the address on your account. The price includes delivery.
        </Text>
      ) : null}
    </OrderScreen>
  );
}
