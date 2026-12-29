import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Members } from '@/components/ajo/members';
import { ChoiceChips } from '@/components/choice-chips';
import { DetailScreen } from '@/components/detail-screen';
import { FormError } from '@/components/form-error';
import { Lines } from '@/components/lines';
import { TotalCard } from '@/components/total-card';
import { Button, Card, LoadError, Message, Sheet, Skeleton, Text } from '@/components/ui';
import { useAct } from '@/hooks/use-act';
import { ajo, placesLeft } from '@/services/ajo';
import { useAjoChecked, useCircle } from '@/services/queries';
import { type AjoCircle } from '@/services/types';
import { radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

/** A circle seen from outside, before joining it. */
export default function JoinCircleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isError, refetch } = useCircle(id);
  return (
    <DetailScreen title="Join a circle">
      {isError ? (
        <LoadError what="this circle" onRetry={refetch} />
      ) : !data ? (
        <Skeleton height={420} round={radius.card} />
      ) : (
        <JoinBody circle={data} />
      )}
    </DetailScreen>
  );
}

function JoinBody({ circle }: { circle: AjoCircle }) {
  const { id, name, about, host, amount, every, members, open } = circle;
  const act = useAct();
  const checked = useAjoChecked().data;
  const free = members.flatMap((m, i) => (m.name ? [] : [String(i + 1)]));
  const [picked, setPicked] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  // The first open turn, unless the person picks another one that is still free.
  const turn = picked && free.includes(picked) ? picked : (free[0] ?? '');

  const joined = members.some((m) => m.you);
  if (joined) return <Redirect href={`/ajo/${id}`} />;
  if (free.length === 0) {
    return (
      <Message
        icon="people-outline"
        title="This circle is full"
        body="Go back and choose another one."
        action={{ label: 'Go back', onPress: () => router.back() }}
      />
    );
  }

  const each = formatNaira(amount, { trimZeros: true });
  const close = () => {
    act.clear();
    setAsking(false);
  };
  // Fresh data then shows the person inside, which opens the circle's own page.
  const join = () => act.run('join', () => ajo.join(id, Number(turn)));

  return (
    <>
      <Text variant="title" center accessibilityRole="header">
        {name}
      </Text>
      {about ? (
        <Text color="textSecondary" center>
          {about}
        </Text>
      ) : null}
      <TotalCard
        label="You take"
        amount={amount * members.length}
        note={`When it is your turn, once in ${members.length} ${every}s`}
      />
      <Card style={styles.lines}>
        <Lines
          items={[
            { label: 'You pay', value: `${each} every ${every}` },
            { label: 'Started by', value: host ?? 'A friend' },
            { label: 'Places left', value: `${placesLeft(circle)} of ${members.length}` },
            { label: 'Who can join', value: open ? 'Anyone with an ID check' : 'People with the code' },
          ]}
        />
      </Card>

      <Text variant="heading" accessibilityRole="header">
        Choose your turn
      </Text>
      <ChoiceChips
        options={free.map((value) => ({ value, label: `Turn ${value}` }))}
        value={turn}
        onChange={setPicked}
      />

      {open && !checked ? (
        <>
          <Text color="textSecondary">
            People here do not know each other, so everyone passes an ID check first. It takes about
            2 minutes.
          </Text>
          <Button
            icon="shield-checkmark-outline"
            label="Check my ID to join"
            disabled={checked === undefined}
            onPress={() => router.push('/ajo/verify')}
          />
        </>
      ) : (
        <Button label="Join this circle" onPress={() => setAsking(true)} />
      )}

      <Members circle={circle} />

      <Sheet open={asking} onClose={close} title="Join this circle?">
        <Card style={styles.lines}>
          <Lines
            items={[
              { label: 'Circle', value: name },
              { label: 'You pay', value: `${each} every ${every}` },
              { label: 'For', value: `${members.length} ${every}s` },
              { label: 'Your turn', value: `${turn} of ${members.length}` },
            ]}
          />
        </Card>
        <Text color="textSecondary">
          Nothing leaves your account now. You start paying when every place is taken. After that you
          must pay every round, even when you have taken your money.
        </Text>
        <FormError message={act.problem} />
        <Button label="Yes, I will pay every round" loading={act.busy === 'join'} onPress={join} />
        <Button variant="secondary" label="Not now" onPress={close} />
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  lines: { paddingHorizontal: spacing.lg },
});
