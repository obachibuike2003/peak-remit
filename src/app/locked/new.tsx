import { useWatch } from 'react-hook-form';
import { z } from 'zod';

import { FormAmount, FormDate, FormInput } from '@/components/form-fields';
import { Lines } from '@/components/lines';
import { OrderScreen } from '@/components/order-screen';
import { Card } from '@/components/ui';
import { useOrderForm } from '@/hooks/use-order-form';
import { lockInterest, lockRate } from '@/services/savings';
import { type Order } from '@/services/types';
import { spacing } from '@/theme';
import { dateLabel, daysUntil } from '@/utils/date';
import { formatNaira, parseNaira } from '@/utils/money';
import { amountText, nameText, pickDate } from '@/utils/schema';

const schema = z.object({
  name: nameText('Give it a name'),
  amount: amountText(1_000_00),
  until: pickDate('Choose when it opens'),
});

export default function NewLockScreen() {
  const form = useOrderForm(schema, { name: '', amount: '', until: 0 });
  const [amount, until] = useWatch({ control: form.control, name: ['amount', 'until'] });
  const kobo = parseNaira(amount) ?? 0;
  const days = until ? daysUntil(until) : 0;

  const toOrder = ({ name, amount, until }: z.infer<typeof schema>): Order => {
    const kobo = parseNaira(amount) ?? 0;
    const days = daysUntil(until);
    const interest = lockInterest(kobo, days);
    return {
      title: 'Locked savings',
      detail: name,
      service: 'locked-savings',
      direction: 'out',
      amount: kobo,
      fee: 0,
      lines: [
        { label: 'Name', value: name },
        { label: 'Opens on', value: dateLabel(until) },
        { label: 'Interest', value: `${formatNaira(interest)} (${lockRate(days)}% a year)` },
        { label: 'You will get', value: formatNaira(kobo + interest) },
        { label: 'Take out early', value: 'Not allowed' },
      ],
      done: {
        title: 'Your money is locked',
        body: `You will get ${formatNaira(kobo + interest)} on ${dateLabel(until)}.`,
      },
      effect: { kind: 'lock', name, until, interest },
    };
  };

  return (
    <OrderScreen
      title="Lock money"
      body="You cannot take it out before the date you pick."
      form={form} toOrder={toOrder}>
      <FormInput
        control={form.control}
        name="name"
        label="What is it for?"
        placeholder="Rent, school fees"
        maxLength={24}
      />
      <FormAmount
        control={form.control}
        name="amount"
        quick={['5,000', '10,000', '20,000', '50,000']}
      />
      <FormDate
        control={form.control}
        name="until"
        label="Open it on"
        firstDay={30}
        lastDay={730}
        hint="From 30 days to 2 years. Longer earns more."
      />
      {days > 0 ? (
        <Card style={{ paddingHorizontal: spacing.lg }}>
          <Lines
            items={[
              { label: 'Interest rate', value: `${lockRate(days)}% a year` },
              { label: 'You will earn', value: formatNaira(lockInterest(kobo, days)) },
              {
                label: 'You will get',
                value: formatNaira(kobo + lockInterest(kobo, days)),
                strong: true,
              },
            ]}
          />
        </Card>
      ) : null}
    </OrderScreen>
  );
}
