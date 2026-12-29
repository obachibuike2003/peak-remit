import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CircleCard } from '@/components/ajo/circle-card';
import { ChoiceChips } from '@/components/choice-chips';
import { DemoNote } from '@/components/demo-note';
import { Menu, MenuRow } from '@/components/menu';
import { TabScreen } from '@/components/tab-screen';
import { Button, Icon, Input, LoadError, Message, Sheet, Skeleton, Text } from '@/components/ui';
import { useAct } from '@/hooks/use-act';
import { useTheme } from '@/hooks/use-theme';
import { ajo, placesLeft } from '@/services/ajo';
import { useAjoChecked, useCircles, usePublicCircles } from '@/services/queries';
import { type AjoCircle } from '@/services/types';
import { radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

const SIDES = [
  { value: 'mine', label: 'My circles' },
  { value: 'public', label: 'Join public' },
] as const;

const HOW_OFTEN = [
  { value: 'all', label: 'All' },
  { value: 'week', label: 'Weekly' },
  { value: 'month', label: 'Monthly' },
] as const;

export default function AjoScreen() {
  const [side, setSide] = useState<'mine' | 'public'>('mine');
  return (
    <TabScreen title="Ajo">
      <Text color="textSecondary">
        Everyone pays the same amount. Each round, one person takes it all.
      </Text>
      <ChoiceChips options={SIDES} value={side} onChange={setSide} />
      {side === 'mine' ? <Mine onPublic={() => setSide('public')} /> : <Public />}
    </TabScreen>
  );
}

function myStatus(circle: AjoCircle) {
  const waiting = placesLeft(circle);
  if (waiting > 0) return `Waiting for ${waiting} more ${waiting === 1 ? 'person' : 'people'}`;
  return circle.paid ? 'You have paid this round' : 'Your payment is due';
}

function Mine({ onPublic }: { onPublic: () => void }) {
  const { data, isError, refetch } = useCircles();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button icon="add" label="Start a circle" onPress={() => router.push('/ajo/new')} />
      <Button
        variant="secondary"
        icon="key-outline"
        label="I have an invite code"
        onPress={() => setOpen(true)}
      />
      {isError ? (
        <LoadError what="your circles" onRetry={refetch} />
      ) : !data ? (
        <Loading />
      ) : data.length === 0 ? (
        <Message
          icon="people-outline"
          title="No circles yet"
          body="Start one with your own people, or join a public one."
          action={{ label: 'See public circles', onPress: onPublic }}
        />
      ) : (
        data.map((circle) => (
          <CircleCard
            key={circle.id}
            circle={circle}
            status={myStatus(circle)}
            onPress={() => router.push(`/ajo/${circle.id}`)}
          />
        ))
      )}
      <Sheet open={open} onClose={() => setOpen(false)} title="Join with a code">
        <CodeForm onFound={() => setOpen(false)} />
      </Sheet>
    </>
  );
}

function CodeForm({ onFound }: { onFound: () => void }) {
  const act = useAct();
  const [code, setCode] = useState('');
  const look = () =>
    act.run('code', async () => {
      const circle = await ajo.findByCode(code);
      onFound();
      router.push(`/ajo/join/${circle.id}`);
    });
  return (
    <View style={styles.form}>
      <Input
        label="Invite code"
        placeholder="ABC-1234"
        value={code}
        onChangeText={(text) => {
          act.clear();
          setCode(text);
        }}
        autoCapitalize="characters"
        autoComplete="off"
        maxLength={10}
        error={act.problem ?? undefined}
        hint="Ask the person who started the circle."
      />
      <DemoNote
        text="Demo code: SIS-2468"
        action={{ label: 'Fill it in', onPress: () => setCode('SIS-2468') }}
      />
      <Button
        label="Find the circle"
        disabled={code.trim().length < 4}
        loading={act.busy === 'code'}
        onPress={look}
      />
    </View>
  );
}

function Public() {
  const { colors } = useTheme();
  const { data, isError, refetch } = usePublicCircles();
  const checked = useAjoChecked().data;
  const [often, setOften] = useState<'all' | 'week' | 'month'>('all');
  const found = data?.filter((c) => often === 'all' || c.every === often);
  return (
    <>
      {checked ? (
        <View style={[styles.checked, { backgroundColor: colors.successTint }]}>
          <Icon name="shield-checkmark" size={22} color="success" />
          <Text variant="label" style={styles.grow}>
            Your ID is checked. You can join.
          </Text>
        </View>
      ) : checked === false ? (
        <Menu>
          <MenuRow
            icon="shield-checkmark-outline"
            title="Check your ID first"
            detail="Everyone in a public circle must pass it"
            onPress={() => router.push('/ajo/verify')}
          />
        </Menu>
      ) : null}
      <ChoiceChips options={HOW_OFTEN} value={often} onChange={setOften} />
      {isError ? (
        <LoadError what="public circles" onRetry={refetch} />
      ) : !found ? (
        <Loading />
      ) : found.length === 0 ? (
        <Message
          icon="people-outline"
          title="No open circles here"
          body="Start a public one and let people join you."
          action={{
            label: 'Start a public circle',
            onPress: () => router.push('/ajo/new?open=1'),
          }}
        />
      ) : (
        <>
          {found.map((circle) => (
            <CircleCard
              key={circle.id}
              circle={circle}
              status={`${placesLeft(circle)} ${placesLeft(circle) === 1 ? 'place' : 'places'} left. You take ${formatNaira(circle.amount * circle.members.length, { trimZeros: true })}`}
              onPress={() => router.push(`/ajo/join/${circle.id}`)}
            />
          ))}
          <Button
            variant="secondary"
            icon="add"
            label="Start a public circle"
            onPress={() => router.push('/ajo/new?open=1')}
          />
        </>
      )}
    </>
  );
}

const Loading = () => [0, 1].map((i) => <Skeleton key={i} height={116} round={radius.card} />);

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  checked: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
  },
  grow: { flex: 1 },
});
