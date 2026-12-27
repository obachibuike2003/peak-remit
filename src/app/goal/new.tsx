import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { FormAmount, FormChips, FormDate, FormInput } from '@/components/form-fields';
import { FormError } from '@/components/form-error';
import { Offline } from '@/components/offline';
import { StepScreen } from '@/components/step-screen';
import { Button, Text } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { errorMessage } from '@/services/errors';
import { savings } from '@/services/savings';
import { daysUntil } from '@/utils/date';
import { formatNaira, parseNaira } from '@/utils/money';
import { amountText, nameText, pickDate } from '@/utils/schema';

const KINDS = [
  { value: 'travel', label: 'Travel' },
  { value: 'home', label: 'Home' },
  { value: 'education', label: 'School' },
  { value: 'other', label: 'Something else' },
] as const;

const schema = z.object({
  name: nameText('Give your goal a name'),
  kind: z.enum(['travel', 'home', 'education', 'other']),
  target: amountText(1_000_00),
  until: pickDate('Choose when you need it'),
});

/** Makes an empty goal. No money moves here, so there is no PIN. */
export default function NewGoalScreen() {
  const online = useOnline();
  const queryClient = useQueryClient();
  const { control, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', kind: 'travel' as const, target: '', until: 0 } as z.infer<
      typeof schema
    >,
  });
  const [target, until] = useWatch({ control, name: ['target', 'until'] });
  const months = until ? Math.max(1, Math.round(daysUntil(until) / 30.4)) : 0;
  const monthly = months ? Math.ceil((parseNaira(target) ?? 0) / months) : 0;

  const submit = handleSubmit(async (values) => {
    try {
      const goal = await savings.createGoal({ ...values, target: parseNaira(values.target) ?? 0 });
      await queryClient.invalidateQueries({ queryKey: ['goals'] });
      router.replace(`/goal/${goal.id}`);
    } catch (error) {
      setError('root', { message: errorMessage(error) });
    }
  });

  return (
    <StepScreen
      title="New goal"
      body="What are you saving for?"
      footer={
        <>
          <FormError message={formState.errors.root?.message} />
          <Button
            label="Create goal"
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
        label="Goal name"
        placeholder="New laptop"
        maxLength={24}
      />
      <FormChips control={control} name="kind" label="Type" options={KINDS} />
      <FormAmount
        control={control}
        name="target"
        label="How much do you need?"
        showBalance={false}
      />
      <FormDate
        control={control}
        name="until"
        label="When do you need it?"
        firstDay={7}
        lastDay={1825}
      />
      {monthly > 0 ? (
        <Text color="textSecondary">
          Save about {formatNaira(monthly, { trimZeros: true })} a month to get there.
        </Text>
      ) : null}
    </StepScreen>
  );
}
