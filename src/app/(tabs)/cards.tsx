import { router } from 'expo-router';

import { BankCardView } from '@/components/bank-card-view';
import { TabScreen } from '@/components/tab-screen';
import { Button, LoadError, Message, Skeleton } from '@/components/ui';
import { useCards } from '@/services/queries';
import { radius } from '@/theme';

export default function CardsScreen() {
  const { data, isError, refetch } = useCards();
  return (
    <TabScreen title="Cards">
      {isError ? (
        <LoadError what="your cards" onRetry={refetch} />
      ) : !data ? (
        <>
          <Skeleton height={196} round={radius.card} />
          <Skeleton height={196} round={radius.card} />
        </>
      ) : (
        <>
          {data.length === 0 ? (
            <Message
              icon="card-outline"
              title="No cards yet"
              body="Get a virtual card to pay online, or a physical card for shops and ATMs."
            />
          ) : null}
          {data.map((card) => (
            <BankCardView
              key={card.id}
              card={card}
              onPress={() => router.push(`/card/${card.id}`)}
            />
          ))}
          <Button
            variant={data.length ? 'secondary' : 'primary'}
            icon="add"
            label="Get a new card"
            onPress={() => router.push('/card/new')}
          />
        </>
      )}
    </TabScreen>
  );
}
