import { z } from 'zod';

import { FormAmount, FormInput, FormList } from '@/components/form-fields';
import { OrderScreen } from '@/components/order-screen';
import { LoadError, Skeleton, Text } from '@/components/ui';
import { useOrderForm } from '@/hooks/use-order-form';
import { feeFor } from '@/services/bank';
import { UserError } from '@/services/errors';
import { useRecipients } from '@/services/queries';
import { type Order } from '@/services/types';
import { radius } from '@/theme';
import { formatNaira, parseNaira } from '@/utils/money';
import { amountText, pick } from '@/utils/schema';

const schema = z.object({
  person: pick('Choose who gets the money'),
  amount: amountText(100_00),
  note: z.string().trim(),
});

/** Money sent again and again to someone you have paid before. Opened with `auto=1`. */
export default function AutoSendScreen() {
  const form = useOrderForm(schema, { person: '', amount: '', note: '' });
  const people = useRecipients();

  const toOrder = ({ person, amount, note }: z.infer<typeof schema>): Order => {
    const to = people.data?.find((p) => `${p.bank} ${p.account}` === person);
    if (!to) throw new UserError('Choose who gets the money');
    const kobo = parseNaira(amount) ?? 0;
    return {
      title: to.name,
      detail: `Transfer to ${to.bank}`,
      party: to,
      direction: 'out',
      amount: kobo,
      fee: feeFor(to.bank, kobo),
      lines: note ? [{ label: 'What for', value: note }] : [],
      done: { title: 'Money sent', body: `${to.name} has received ${formatNaira(kobo)}.` },
    };
  };

  return (
    <OrderScreen
      title="Send money"
      body="Choose someone you have paid before."
      form={form}
      toOrder={toOrder}>
      {people.isError ? (
        <LoadError what="your people" onRetry={people.refetch} />
      ) : !people.data ? (
        <Skeleton height={200} round={radius.card} />
      ) : people.data.length === 0 ? (
        <Text color="textSecondary">Send money to someone first. Then they will show here.</Text>
      ) : (
        <FormList
          control={form.control}
          name="person"
          choices={people.data.slice(0, 6).map((p) => ({
            id: `${p.bank} ${p.account}`,
            title: p.name,
            detail: `${p.bank}, ${p.account}`,
            side: '',
          }))}
        />
      )}
      <FormAmount
        control={form.control}
        name="amount"
        quick={['5,000', '10,000', '20,000', '50,000']}
      />
      <FormInput
        control={form.control}
        name="note"
        label="Note (you can skip this)"
        placeholder="What is it for?"
        maxLength={40}
      />
    </OrderScreen>
  );
}
