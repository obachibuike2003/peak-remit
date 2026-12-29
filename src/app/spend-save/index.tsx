import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ChoiceChips } from '@/components/choice-chips';
import { DemoNote } from '@/components/demo-note';
import { DetailScreen } from '@/components/detail-screen';
import { FormError } from '@/components/form-error';
import { Lines } from '@/components/lines';
import { TotalCard } from '@/components/total-card';
import { TransactionRow } from '@/components/transaction-row';
import { Button, Card, LoadError, Message, Sheet, Skeleton, Text } from '@/components/ui';
import { useAct } from '@/hooks/use-act';
import { useOnline } from '@/hooks/use-online';
import { useSpendSave, useTransactions } from '@/services/queries';
import { cutOf, RATES, spendSave } from '@/services/spend-save';
import { type SpendSave } from '@/services/types';
import { radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

const EXAMPLE = 10_000_00;
const SHOWN = 10;
const OPTIONS = RATES.map((rate) => ({ value: String(rate), label: `${rate}%` }));

export default function SpendSaveScreen() {
  const { data, isError, refetch } = useSpendSave();
  return (
    <DetailScreen title="Spend and save">
      {data ? (
        <Body plan={data} />
      ) : isError ? (
        <LoadError what="Spend and save" onRetry={refetch} />
      ) : (
        <>
          <Skeleton height={150} round={radius.card} />
          <Skeleton height={220} round={radius.card} />
        </>
      )}
    </DetailScreen>
  );
}

function Body({ plan }: { plan: SpendSave }) {
  const online = useOnline();
  const act = useAct();
  const [picked, setPicked] = useState<number | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const percent = picked ?? plan.percent;
  const changed = plan.on && percent !== plan.percent;
  const example = `${formatNaira(cutOf(EXAMPLE, percent), { trimZeros: true })} is saved when you pay ${formatNaira(EXAMPLE, { trimZeros: true })}`;

  const start = async () => {
    if (await act.run('on', () => spendSave.turnOn(percent))) {
      setPicked(null);
      setReviewing(false);
    }
  };

  return (
    <>
      <TotalCard
        label="Saved so far"
        amount={plan.saved}
        note={plan.on ? `On. Saving ${plan.percent}% of each payment` : 'Off'}
      />
      {plan.saved > 0 ? (
        <Button
          variant="secondary"
          label="Take money out"
          onPress={() => router.push('/spend-save/out')}
        />
      ) : null}

      <Card style={styles.card}>
        <View style={styles.words}>
          <Text variant="heading" accessibilityRole="header">
            How much should we save?
          </Text>
          <Text color="textSecondary">
            Each time you pay, this part moves from your balance to your savings.
          </Text>
        </View>
        <ChoiceChips
          options={OPTIONS}
          value={String(percent)}
          onChange={(value) => setPicked(Number(value))}
        />
        <Text variant="label" color="brandInk" accessibilityLiveRegion="polite">
          {example}.
        </Text>
        <FormError message={reviewing ? null : act.problem} />
        {!plan.on || changed ? (
          <Button
            label={plan.on ? `Change to ${percent}%` : 'Turn on'}
            disabled={!online || act.busy !== null}
            onPress={() => {
              act.clear();
              setReviewing(true);
            }}
          />
        ) : null}
        {plan.on ? (
          <Button
            variant="secondary"
            label="Turn off"
            loading={act.busy === 'off'}
            disabled={!online || act.busy !== null}
            onPress={() => act.run('off', spendSave.turnOff)}
          />
        ) : null}
      </Card>

      <Text variant="heading" accessibilityRole="header">
        Activity
      </Text>
      <Activity on={plan.on} />
      <DemoNote text="Demo: only pretend money is saved." />

      <Sheet open={reviewing} onClose={() => setReviewing(false)} title="Check your plan">
        <Lines
          items={[
            { label: 'We save', value: `${percent}% of each payment` },
            { label: 'Example', value: example },
            { label: 'Taken from', value: 'Your main balance' },
            { label: 'Not counted', value: 'Savings, ajo, stocks and withdrawals' },
            { label: 'Balance too low', value: 'We skip that one' },
          ]}
        />
        <FormError message={act.problem} />
        <Button
          label={plan.on ? 'Yes, change it' : 'Yes, turn it on'}
          loading={act.busy === 'on'}
          disabled={!online}
          onPress={start}
        />
      </Sheet>
    </>
  );
}

function Activity({ on }: { on: boolean }) {
  const { data, isError, refetch } = useTransactions();
  if (isError) return <LoadError what="your activity" onRetry={refetch} />;
  if (!data) return <Skeleton height={76} round={radius.panel} />;
  // Seen from the pot, so money saved is positive.
  const items = data
    .filter((t) => t.service === 'spend-save')
    .slice(0, SHOWN)
    .map((t) => ({ ...t, amount: -t.amount }));
  if (items.length === 0) {
    return (
      <Message
        icon="bag-add-outline"
        title="Nothing saved yet"
        body={on ? 'Your next payment will add to it.' : 'Turn it on, then pay as usual.'}
      />
    );
  }
  return items.map((item) => <TransactionRow key={item.id} item={item} showDay />);
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.lg },
  words: { gap: spacing.xs },
});
