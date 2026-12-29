import { z } from 'zod';

import { FormAmount } from '@/components/form-fields';
import { OrderScreen } from '@/components/order-screen';
import { LoadError, Skeleton } from '@/components/ui';
import { useOrderForm } from '@/hooks/use-order-form';
import { UserError } from '@/services/errors';
import { useSpendSave } from '@/services/queries';
import { type Order } from '@/services/types';
import { formatNaira, formatTyped, parseNaira } from '@/utils/money';
import { amountText } from '@/utils/schema';

const schema = z.object({ amount: amountText(1_00) });

/** Moves money from the Spend and save pot back to the main balance. */
export default function TakeOutScreen() {
  const { data, isError, refetch } = useSpendSave();
  const form = useOrderForm(schema, { amount: '' });

  const toOrder = ({ amount }: z.infer<typeof schema>): Order => {
    if (!data) throw new UserError('Your savings are still loading. Try again.');
    const kobo = parseNaira(amount) ?? 0;
    if (kobo > data.saved) {
      throw new UserError(`You have saved ${formatNaira(data.saved)}. Take out a smaller amount.`);
    }
    return {
      title: 'Money from savings',
      detail: 'Spend and save',
      service: 'spend-save',
      direction: 'in',
      amount: kobo,
      fee: 0,
      lines: [
        { label: 'Saved now', value: formatNaira(data.saved) },
        { label: 'Saved after', value: formatNaira(data.saved - kobo) },
      ],
      done: { title: 'Money moved', body: `${formatNaira(kobo)} is in your main balance.` },
      effect: { kind: 'spend-save' },
    };
  };

  return (
    <OrderScreen
      title="Take money out"
      body={data ? `You have saved ${formatNaira(data.saved)}. Taking it out is free.` : undefined}
      form={form}
      toOrder={toOrder}
      disabled={!data}>
      {isError ? (
        <LoadError what="your savings" onRetry={refetch} />
      ) : !data ? (
        <Skeleton height={56} />
      ) : (
        <FormAmount
          control={form.control}
          name="amount"
          showBalance={false}
          quick={data.saved > 0 ? [formatTyped((data.saved / 100).toFixed(2))] : []}
        />
      )}
    </OrderScreen>
  );
}
