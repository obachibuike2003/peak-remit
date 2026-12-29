import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Art } from '@/components/art';
import { GoalCard, GoalCardSkeleton } from '@/components/goal-card';
import { LockCard } from '@/components/lock-card';
import { SectionHeading } from '@/components/section-heading';
import { DetailScreen } from '@/components/detail-screen';
import { TotalCard } from '@/components/total-card';
import { Card, Icon, LoadError, Message, PressableScale, Skeleton, Text } from '@/components/ui';
import { useGoals, useLocks, useSpendSave } from '@/services/queries';
import { usePreferences } from '@/store/preferences';
import { radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

export default function SavingsScreen() {
  const goals = useGoals();
  const locks = useLocks();
  const pot = useSpendSave();
  const hidden = usePreferences((s) => s.balanceHidden);
  const total =
    goals.data &&
    locks.data &&
    pot.data &&
    [pot.data.saved, ...goals.data.map((g) => g.saved), ...locks.data.map((l) => l.amount)].reduce(
      (sum, amount) => sum + amount,
      0,
    );
  const failed = goals.isError || locks.isError || pot.isError;
  const potNote = !pot.data
    ? ''
    : `${pot.data.on ? `On, ${pot.data.percent}% of each payment` : 'Off'}. ${
        hidden ? 'Amount hidden' : `${formatNaira(pot.data.saved, { trimZeros: true })} saved`
      }`;

  return (
    <DetailScreen title="Savings">
      {total !== undefined ? (
        <TotalCard label="Total saved" amount={total} />
      ) : failed ? null : (
        <Skeleton height={130} round={radius.card} />
      )}

      {pot.isError ? (
        <LoadError what="Spend and save" onRetry={pot.refetch} />
      ) : pot.data ? (
        <PressableScale
          accessibilityLabel={`Spend and save. ${potNote}`}
          onPress={() => router.push('/spend-save')}>
          <Card style={styles.pot}>
            <Art name="spend-save" />
            <View style={styles.words}>
              <Text variant="label">Spend and save</Text>
              <Text variant="caption" color="textSecondary">
                {potNote}
              </Text>
            </View>
            <Icon name="chevron-forward" size={18} color="brandInk" />
          </Card>
        </PressableScale>
      ) : (
        <Skeleton height={76} round={radius.card} />
      )}

      <SectionHeading
        title="Goals"
        action="New goal"
        actionLabel="Start a new goal"
        onPress={() => router.push('/goal/new')}
      />
      {goals.isError ? (
        <LoadError what="your goals" onRetry={goals.refetch} />
      ) : !goals.data ? (
        [0, 1].map((i) => <GoalCardSkeleton key={i} />)
      ) : goals.data.length === 0 ? (
        <Message
          icon="flag-outline"
          title="No goals yet"
          body="Start a goal for something you want."
        />
      ) : (
        goals.data.map((goal) => (
          <GoalCard key={goal.id} goal={goal} onPress={() => router.push(`/goal/${goal.id}`)} />
        ))
      )}

      <SectionHeading
        title="Locked savings"
        action="Lock money"
        actionLabel="Lock some money"
        onPress={() => router.push('/locked/new')}
      />
      {locks.isError ? (
        <LoadError what="your locked savings" onRetry={locks.refetch} />
      ) : !locks.data ? (
        <Skeleton height={190} round={radius.card} />
      ) : locks.data.length === 0 ? (
        <Message
          icon="lock-closed-outline"
          title="Nothing locked"
          body="Lock money until a date you pick and earn interest."
        />
      ) : (
        locks.data.map((lock) => <LockCard key={lock.id} lock={lock} />)
      )}
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  pot: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  words: { flex: 1, gap: 2 },
});
