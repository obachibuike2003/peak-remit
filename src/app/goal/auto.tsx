import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { DemoNote } from '@/components/demo-note';
import { FormError } from '@/components/form-error';
import { FormAmount, FormChips } from '@/components/form-fields';
import { Lines } from '@/components/lines';
import { Offline } from '@/components/offline';
import { StepScreen } from '@/components/step-screen';
import { Button, LoadError, Sheet, Skeleton } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { errorMessage } from '@/services/errors';
import { useGoal } from '@/services/queries';
import { savings } from '@/services/savings';
import { type AutoSave, type Goal } from '@/services/types';
import { dateLabel, EVERY, firstRun } from '@/utils/date';
import { formatNaira, formatTyped, parseNaira } from '@/utils/money';
import { amountText } from '@/utils/schema';

const schema = z.object({ amount: amountText(100_00), every: z.enum(['day', 'week', 'month']) });

export default function AutoSaveScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const goal = useGoal(id);
  if (goal.data) return <AutoSaveForm goal={goal.data} />;
  return (
    <StepScreen title="Automatic saving">
      {goal.isError ? (
        <LoadError what="this goal" onRetry={goal.refetch} />
      ) : (
        <Skeleton height={240} />
      )}
    </StepScreen>
  );
}

function AutoSaveForm({ goal }: { goal: Goal }) {
  const online = useOnline();
  const queryClient = useQueryClient();
  const [reviewing, setReviewing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      amount: goal.auto ? formatTyped(String(goal.auto.amount / 100)) : '',
      every: goal.auto?.every ?? 'week',
    },
  });
  const values = useWatch({ control });
  const every = values.every ?? 'week';
  const plan: AutoSave = { amount: parseNaira(values.amount ?? '') ?? 0, every };

  const save = async (auto?: AutoSave) => {
    setBusy(true);
    setProblem(null);
    try {
      await savings.setAuto(goal.id, auto);
      await queryClient.invalidateQueries({ queryKey: ['goals'] });
      setReviewing(false);
      router.back();
    } catch (error) {
      setProblem(errorMessage(error));
      setBusy(false);
    }
  };

  return (
    <StepScreen
      title="Automatic saving"
      body={`Move money to ${goal.name} without thinking about it.`}
      footer={
        <>
          <Button
            label="Continue"
            disabled={!online || busy}
            onPress={handleSubmit(() => setReviewing(true))}
          />
          {goal.auto ? (
            <Button
              variant="secondary"
              label="Turn off"
              disabled={!online || busy}
              onPress={() => save()}
            />
          ) : null}
        </>
      }>
      <Offline />
      <FormError message={reviewing ? null : problem} />
      <FormAmount
        control={control}
        name="amount"
        quick={['1,000', '2,000', '5,000', '10,000']}
      />
      <FormChips control={control} name="every" label="How often?" options={EVERY} />
      <DemoNote text="Demo: no money will move by itself." />

      <Sheet open={reviewing} onClose={() => setReviewing(false)} title="Check your plan">
        <Lines
          items={[
            { label: 'Goal', value: goal.name },
            { label: 'Amount', value: formatNaira(plan.amount) },
            { label: 'How often', value: EVERY.find((e) => e.value === every)?.label ?? '' },
            { label: 'First time', value: dateLabel(firstRun(every)) },
          ]}
        />
        <FormError message={problem} />
        <Button label="Turn on" loading={busy} disabled={!online} onPress={() => save(plan)} />
      </Sheet>
    </StepScreen>
  );
}
