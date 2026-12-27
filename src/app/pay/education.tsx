import { useWatch } from 'react-hook-form';
import { z } from 'zod';

import { FormChips, FormList } from '@/components/form-fields';
import { Lines } from '@/components/lines';
import { OrderScreen } from '@/components/order-screen';
import { Card } from '@/components/ui';
import { useOrderForm } from '@/hooks/use-order-form';
import { UserError } from '@/services/errors';
import { EXAMS } from '@/services/products';
import { type Order } from '@/services/types';
import { spacing } from '@/theme';
import { formatNaira } from '@/utils/money';
import { pick } from '@/utils/schema';

const schema = z.object({ exam: pick('Choose an exam'), count: z.string() });

const tokens = (count: string) => `${count} ${count === '1' ? 'token' : 'tokens'}`;

export default function EducationScreen() {
  const form = useOrderForm(schema, { exam: 'waec', count: '1' });
  const [exam, count] = useWatch({ control: form.control, name: ['exam', 'count'] });
  const price = EXAMS.find((e) => e.id === exam)?.price ?? 0;

  const toOrder = ({ exam, count }: z.infer<typeof schema>): Order => {
    const chosen = EXAMS.find((e) => e.id === exam);
    if (!chosen) throw new UserError('Choose an exam');
    return {
      title: `${chosen.name} result token`,
      detail: tokens(count),
      service: 'education',
      direction: 'out',
      amount: chosen.price * Number(count),
      fee: 0,
      lines: [
        { label: 'How many', value: tokens(count) },
        { label: 'Price of one', value: formatNaira(chosen.price) },
      ],
      done: {
        title: count === '1' ? 'Your token is ready' : 'Your tokens are ready',
        body: `Use it on the ${chosen.name} website to check a result.`,
      },
      effect: {
        kind: 'codes',
        label: `${chosen.name} token`,
        count: Number(count),
        digits: 12,
      },
    };
  };

  return (
    <OrderScreen
      title="Exam tokens"
      body="Buy a token to check WAEC or NECO results."
      form={form} toOrder={toOrder}>
      <FormList
        control={form.control}
        name="exam"
        choices={EXAMS.map((e) => ({
          id: e.id,
          title: e.name,
          detail: e.detail,
          side: formatNaira(e.price, { trimZeros: true }),
        }))}
      />
      <FormChips
        control={form.control}
        name="count"
        label="How many?"
        options={['1', '2', '3', '4', '5'].map((value) => ({ value, label: value }))}
      />
      <Card style={{ paddingHorizontal: spacing.lg }}>
        <Lines
          items={[{ label: 'Total', value: formatNaira(price * Number(count)), strong: true }]}
        />
      </Card>
    </OrderScreen>
  );
}
