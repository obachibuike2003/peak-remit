import { useLocalSearchParams } from 'expo-router';
import { z } from 'zod';

import { FormAmount } from '@/components/form-fields';
import { OrderScreen } from '@/components/order-screen';
import { LoadError, Skeleton } from '@/components/ui';
import { useOrderForm } from '@/hooks/use-order-form';
import { UserError } from '@/services/errors';
import { useGoal } from '@/services/queries';
import { type Order } from '@/services/types';
import { formatNaira, parseNaira } from '@/utils/money';
import { amountText } from '@/utils/schema';

const schema = z.object({ amount: amountText(100_00) });

/** Puts money in a goal, or takes it out with `way=out`. */
export default function MoveGoalMoneyScreen() {
  const { id, way } = useLocalSearchParams<{ id: string; way?: string }>();
  const taking = way === 'out';
  const goal = useGoal(id);
  const form = useOrderForm(schema, { amount: '' });

  const toOrder = ({ amount }: z.infer<typeof schema>): Order => {
    if (!goal.data) throw new UserError('Your goal is still loading. Try again.');
    const { name, saved } = goal.data;
    const kobo = parseNaira(amount) ?? 0;
    if (taking && kobo > saved) {
      throw new UserError(`This goal has ${formatNaira(saved)}. Take out a smaller amount.`);
    }
    return {
      title: taking ? 'Money from goal' : 'Goal top up',
      detail: name,
      service: 'savings',
      direction: taking ? 'in' : 'out',
      amount: kobo,
      fee: 0,
      lines: [
        { label: 'Goal', value: name },
        { label: 'Saved now', value: formatNaira(saved) },
        { label: 'Saved after', value: formatNaira(taking ? saved - kobo : saved + kobo) },
      ],
      done: taking
        ? { title: 'Money moved', body: `${formatNaira(kobo)} is in your main balance.` }
        : { title: 'Goal topped up', body: `You added ${formatNaira(kobo)} to ${name}.` },
      effect: { kind: 'goal', id },
    };
  };

  return (
    <OrderScreen
      title={taking ? 'Take money out' : 'Top up'}
      body={
        goal.data
          ? `${goal.data.name} has ${formatNaira(goal.data.saved, { trimZeros: true })}.`
          : undefined
      }
      form={form} toOrder={toOrder}
      disabled={!goal.data}>
      {goal.isError ? (
        <LoadError what="this goal" onRetry={goal.refetch} />
      ) : !goal.data ? (
        <Skeleton height={56} />
      ) : (
        <FormAmount
          control={form.control}
          name="amount"
          showBalance={!taking}
          quick={['1,000', '5,000', '10,000', '20,000']}
        />
      )}
    </OrderScreen>
  );
}
