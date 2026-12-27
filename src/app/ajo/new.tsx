import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { FormError } from '@/components/form-error';
import { FormAmount, FormChips, FormInput } from '@/components/form-fields';
import { Lines } from '@/components/lines';
import { Offline } from '@/components/offline';
import { StepScreen } from '@/components/step-screen';
import { Button, Card } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { errorMessage } from '@/services/errors';
import { savings } from '@/services/savings';
import { spacing } from '@/theme';
import { formatNaira, parseNaira } from '@/utils/money';
import { amountText, nameText } from '@/utils/schema';

const schema = z.object({
  name: nameText('Give your circle a name'),
  amount: amountText(500_00),
  every: z.enum(['week', 'month']),
  people: z.string(),
});

/** Makes a circle to invite people to. No money moves here, so there is no PIN. */
export default function NewCircleScreen() {
  const online = useOnline();
  const queryClient = useQueryClient();
  const { control, handleSubmit, setError, formState } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', amount: '', every: 'month', people: '5' },
  });
  const [amount, people] = useWatch({ control, name: ['amount', 'people'] });

  const submit = handleSubmit(async (values) => {
    try {
      const circle = await savings.createCircle({
        ...values,
        amount: parseNaira(values.amount) ?? 0,
        people: Number(values.people),
      });
      await queryClient.invalidateQueries({ queryKey: ['circles'] });
      router.replace(`/ajo/${circle.id}`);
    } catch (error) {
      setError('root', { message: errorMessage(error) });
    }
  });

  return (
    <StepScreen
      title="Start a circle"
      body="Only invite people you know and trust."
      footer={
        <>
          <FormError message={formState.errors.root?.message} />
          <Button
            label="Create circle"
            onPress={submit}
            loading={formState.isSubmitting}
            disabled={!online}
          />
        </>
      }>
      <Offline />
      <FormInput
        control={control}
        name="name"
        label="Circle name"
        placeholder="Market women"
        maxLength={24}
      />
      <FormAmount
        control={control}
        name="amount"
        label="How much does each person pay?"
        showBalance={false}
        quick={['5,000', '10,000', '20,000']}
      />
      <FormChips
        control={control}
        name="every"
        label="How often?"
        options={[
          { value: 'week', label: 'Every week' },
          { value: 'month', label: 'Every month' },
        ]}
      />
      <FormChips
        control={control}
        name="people"
        label="How many people, with you?"
        options={['3', '4', '5', '6', '8', '10', '12'].map((value) => ({ value, label: value }))}
      />
      <Card style={{ paddingHorizontal: spacing.lg }}>
        <Lines
          items={[
            {
              label: 'Each person takes',
              value: formatNaira((parseNaira(amount) ?? 0) * Number(people)),
              strong: true,
            },
          ]}
        />
      </Card>
    </StepScreen>
  );
}
