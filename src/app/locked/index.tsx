import { router } from 'expo-router';

import { DetailScreen } from '@/components/detail-screen';
import { LockCard } from '@/components/lock-card';
import { TotalCard } from '@/components/total-card';
import { Button, LoadError, Message, Skeleton } from '@/components/ui';
import { useLocks } from '@/services/queries';
import { radius } from '@/theme';

export default function LockedScreen() {
  const { data, isError, refetch } = useLocks();
  return (
    <DetailScreen title="Locked savings">
      {isError ? (
        <LoadError what="your locked savings" onRetry={refetch} />
      ) : !data ? (
        <Skeleton height={320} round={radius.card} />
      ) : (
        <>
          <TotalCard
            label="Total locked"
            amount={data.reduce((sum, lock) => sum + lock.amount, 0)}
            note="Earn 8% to 14% a year"
          />
          <Button
            icon="lock-closed-outline"
            label="Lock money"
            onPress={() => router.push('/locked/new')}
          />
          {data.length === 0 ? (
            <Message
              icon="lock-closed-outline"
              title="Nothing locked"
              body="Lock money until a date you pick and earn interest."
            />
          ) : (
            data.map((lock) => <LockCard key={lock.id} lock={lock} />)
          )}
        </>
      )}
    </DetailScreen>
  );
}
