import { useLocalSearchParams } from 'expo-router';
import { useWatch } from 'react-hook-form';
import { z } from 'zod';

import { FormInput } from '@/components/form-fields';
import { Lines } from '@/components/lines';
import { OrderScreen } from '@/components/order-screen';
import { Card, LoadError, Skeleton } from '@/components/ui';
import { useOrderForm } from '@/hooks/use-order-form';
import { UserError } from '@/services/errors';
import { stockFee } from '@/services/products';
import { useStock } from '@/services/queries';
import { type Order } from '@/services/types';
import { spacing } from '@/theme';
import { formatNaira } from '@/utils/money';
import { onlyDigits } from '@/utils/schema';

const schema = z.object({
  units: z.string().refine((text) => Number(text) >= 1, 'Enter how many units, from 1'),
});

/** Buys shares, or sells them with `way=sell`. */
export default function TradeScreen() {
  const { ticker, way } = useLocalSearchParams<{ ticker: string; way?: string }>();
  const selling = way === 'sell';
  const stock = useStock(ticker);
  const form = useOrderForm(schema, { units: '' });
  const units = Number(useWatch({ control: form.control, name: 'units' })) || 0;
  const price = stock.data?.price ?? 0;

  const toOrder = ({ units }: z.infer<typeof schema>): Order => {
    if (!stock.data) throw new UserError('The price is still loading. Try again.');
    const { name, price, units: owned } = stock.data;
    const count = Number(units);
    if (selling && count > owned) throw new UserError(`You own ${owned} units. Sell fewer.`);
    const amount = price * count;
    return {
      title: selling ? 'Shares sold' : 'Stocks',
      detail: `${name}, ${count} units`,
      service: 'stocks',
      direction: selling ? 'in' : 'out',
      amount,
      fee: selling ? 0 : stockFee(amount),
      lines: [
        { label: 'Company', value: name },
        { label: 'Units', value: String(count) },
        { label: 'Price of one', value: formatNaira(price) },
      ],
      done: selling
        ? { title: 'Shares sold', body: `${formatNaira(amount)} is in your main balance.` }
        : { title: 'You own more shares', body: `You now have ${owned + count} units of ${name}.` },
      effect: { kind: 'stock', ticker, units: selling ? -count : count },
    };
  };

  return (
    <OrderScreen
      title={selling ? 'Sell shares' : 'Buy shares'}
      body={
        stock.data ? `${stock.data.name}, ${formatNaira(price)} for one unit.` : undefined
      }
      form={form} toOrder={toOrder}
      disabled={!stock.data}>
      {stock.isError ? (
        <LoadError what="the price" onRetry={stock.refetch} />
      ) : !stock.data ? (
        <Skeleton height={56} />
      ) : (
        <>
          <FormInput
            control={form.control}
            name="units"
            clean={onlyDigits(6)}
            label="How many units?"
            placeholder="0"
            hint={selling ? `You own ${stock.data.units} units` : undefined}
            keyboardType="number-pad"
          />
          <Card style={{ paddingHorizontal: spacing.lg }}>
            <Lines
              items={[
                {
                  label: selling ? 'You will get' : 'Cost',
                  value: formatNaira(price * units),
                  strong: true,
                },
                ...(selling || units === 0
                  ? []
                  : [{ label: 'Fee', value: formatNaira(stockFee(price * units)) }]),
              ]}
            />
          </Card>
        </>
      )}
    </OrderScreen>
  );
}
