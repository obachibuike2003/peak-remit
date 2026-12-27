import { router } from 'expo-router';

import { GoalCard, GoalCardSkeleton } from '@/components/goal-card';
import { LockCard } from '@/components/lock-card';
import { SectionHeading } from '@/components/section-heading';
import { DetailScreen } from '@/components/detail-screen';
import { TotalCard } from '@/components/total-card';
import { LoadError, Message, Skeleton } from '@/components/ui';
import { useGoals, useLocks } from '@/services/queries';
import { radius } from '@/theme';

export default function SavingsScreen() {
  const goals = useGoals();
  const locks = useLocks();
  const total =
    goals.data &&
    locks.data &&
    [...goals.data.map((g) => g.saved), ...locks.data.map((l) => l.amount)].reduce(
      (sum, amount) => sum + amount,
      0,
    );
  const failed = goals.isError || locks.isError;

  return (
    <DetailScreen title="Savings">
      {total !== undefined ? (
        <TotalCard label="Total saved" amount={total} />
      ) : failed ? null : (
        <Skeleton height={130} round={radius.card} />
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
