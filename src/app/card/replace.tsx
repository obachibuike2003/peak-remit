import { useLocalSearchParams } from 'expo-router';
import { z } from 'zod';

import { FormPicker } from '@/components/form-fields';
import { OrderScreen } from '@/components/order-screen';
import { LoadError, Skeleton, Text } from '@/components/ui';
import { useOrderForm } from '@/hooks/use-order-form';
import { CARD_PRICE } from '@/services/cards';
import { UserError } from '@/services/errors';
import { useCard } from '@/services/queries';
import { type Order } from '@/services/types';
import { radius } from '@/theme';
import { formatNaira } from '@/utils/money';
import { pick } from '@/utils/schema';

const schema = z.object({ reason: pick('Choose a reason') });

const REASONS = ['It is lost', 'It was stolen', 'It is damaged', 'Someone else knows the details'].map(
  (label) => ({ value: label, label }),
);

export default function ReplaceCardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: card, isError, refetch } = useCard(id);
  const form = useOrderForm(schema, { reason: '' });

  const toOrder = ({ reason }: z.infer<typeof schema>): Order => {
    if (!card) throw new UserError('Your card is still loading. Try again.');
    const virtual = card.kind === 'virtual';
    return {
      title: 'Card replacement',
      detail: card.name,
      service: 'cards',
      direction: 'out',
      amount: CARD_PRICE[card.kind],
      fee: 0,
      lines: [
        { label: 'Old card', value: `Ends in ${card.last4}` },
        { label: 'Reason', value: reason },
        { label: 'New card', value: virtual ? 'Ready right away' : 'Arrives in 5 days' },
      ],
      done: {
        title: virtual ? 'Your new card is ready' : 'Your new card is on the way',
        body: `The old card ending in ${card.last4} no longer works.`,
      },
      effect: { kind: 'card', card: card.kind, name: card.name, replaces: card.id },
    };
  };

  return (
    <OrderScreen
      title="Replace card"
      body="The old card stops working as soon as you pay."
      form={form}
      toOrder={toOrder}
      disabled={!card}>
      {isError ? (
        <LoadError what="this card" onRetry={refetch} />
      ) : !card ? (
        <Skeleton height={56} round={radius.md} />
      ) : (
        <>
          <FormPicker
            control={form.control}
            name="reason"
            label="What happened?"
            placeholder="Choose a reason"
            icon="help-circle-outline"
            options={REASONS}
          />
          <Text color="textSecondary">
            A new {card.kind} card costs {formatNaira(CARD_PRICE[card.kind], { trimZeros: true })}. It
            keeps the same name, limit and settings.
          </Text>
        </>
      )}
    </OrderScreen>
  );
}
