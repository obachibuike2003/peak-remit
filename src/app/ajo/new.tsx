import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { FormError } from '@/components/form-error';
import { FormAmount, FormChips, FormInput } from '@/components/form-fields';
import { Lines } from '@/components/lines';
import { Offline } from '@/components/offline';
import { StepScreen } from '@/components/step-screen';
import { Button, Card, Text } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { ajo } from '@/services/ajo';
import { errorMessage } from '@/services/errors';
import { useAjoChecked } from '@/services/queries';
import { spacing } from '@/theme';
import { formatNaira, parseNaira } from '@/utils/money';
import { amountText, nameText } from '@/utils/schema';

const schema = z.object({
  name: nameText('Give your circle a name'),
  amount: amountText(500_00),
  every: z.enum(['week', 'month']),
  people: z.string(),
  who: z.enum(['private', 'public']),
});

const WHO = {
  private: 'Only people you give the invite code can join.',
  public:
    'It shows in the public list and anyone who passes the ID check can join. You start it, so you take the money last.',
};

/** Makes a circle to invite people to. No money moves here, so there is no PIN. */
export default function NewCircleScreen() {
  const online = useOnline();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ open?: string }>();
  const checked = useAjoChecked().data;
  const { control, handleSubmit, setError, formState } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', amount: '', every: 'month', people: '5', who: params.open ? 'public' : 'private' },
  });
  const [amount, people, who] = useWatch({ control, name: ['amount', 'people', 'who'] });
  const needsCheck = who === 'public' && !checked;

  const submit = handleSubmit(async (values) => {
    // The form waits here with its answers while the ID check is open on top.
    if (needsCheck) return router.push('/ajo/verify');
    try {
      const circle = await ajo.create({
        name: values.name,
        every: values.every,
        amount: parseNaira(values.amount) ?? 0,
        people: Number(values.people),
        open: values.who === 'public',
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
      body="No money moves until every place is taken."
      footer={
        <>
          <FormError message={formState.errors.root?.message} />
          <Button
            label={needsCheck ? 'Check my ID, then create' : 'Create circle'}
            onPress={submit}
            loading={formState.isSubmitting}
            disabled={!online}
          />
        </>
      }>
      <Offline />
      <FormChips
        control={control}
        name="who"
        label="Who can join?"
        options={[
          { value: 'private', label: 'My own people' },
          { value: 'public', label: 'Anyone' },
        ]}
      />
      <Text variant="caption" color="textSecondary">
        {WHO[who]}
      </Text>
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
