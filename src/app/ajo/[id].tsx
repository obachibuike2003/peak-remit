import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Members } from '@/components/ajo/members';
import { Codes } from '@/components/codes';
import { DemoNote } from '@/components/demo-note';
import { DetailScreen } from '@/components/detail-screen';
import { FormError } from '@/components/form-error';
import { TotalCard } from '@/components/total-card';
import { Button, Icon, LoadError, Sheet, Skeleton, Text } from '@/components/ui';
import { useAct } from '@/hooks/use-act';
import { useOnline } from '@/hooks/use-online';
import { useCheckout } from '@/hooks/use-order-form';
import { useTheme } from '@/hooks/use-theme';
import { ajo } from '@/services/ajo';
import { errorMessage } from '@/services/errors';
import { useCircle } from '@/services/queries';
import { type AjoCircle } from '@/services/types';
import { radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

export default function CircleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isError, refetch } = useCircle(id);
  return (
    <DetailScreen title={data?.name ?? 'Ajo circle'}>
      {isError ? (
        <LoadError what="this circle" onRetry={refetch} />
      ) : data ? (
        <CircleBody circle={data} />
      ) : (
        <Skeleton height={420} round={radius.card} />
      )}
    </DetailScreen>
  );
}

function CircleBody({ circle }: { circle: AjoCircle }) {
  const { colors } = useTheme();
  const online = useOnline();
  const checkout = useCheckout();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const { members, round, every, amount, name } = circle;
  const full = members.every((m) => m.name);
  const taker = members[round - 1];
  const act = useAct();
  const [leaving, setLeaving] = useState(false);
  const yours = circle.host === 'You';
  const stay = () => {
    act.clear();
    setLeaving(false);
  };
  const leave = () =>
    act.run('leave', async () => {
      await ajo.leave(circle.id);
      setLeaving(false);
      router.back();
    });

  const pay = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await checkout({
        title: 'Ajo contribution',
        detail: `${name}, ${every} ${round}`,
        service: 'ajo',
        direction: 'out',
        amount,
        fee: 0,
        lines: [
          { label: 'Circle', value: name },
          { label: 'Round', value: `${round} of ${members.length}` },
          { label: 'Goes to', value: taker?.name ?? '' },
        ],
        done: { title: 'You have paid', body: `Your part for ${every} ${round} is in.` },
        effect: { kind: 'ajo', id: circle.id },
      });
    } catch (error) {
      setProblem(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <TotalCard
        label="Each person takes"
        amount={amount * members.length}
        note={
          full
            ? `Round ${round} of ${members.length}. ${taker?.you ? 'It is your turn' : `${taker?.name} takes it`}.`
            : 'It starts when everyone has joined.'
        }
      />
      {full ? (
        circle.paid ? (
          <View style={[styles.paid, { backgroundColor: colors.successTint }]}>
            <Icon name="checkmark-circle" size={22} color="success" />
            <Text variant="label">You have paid for this {every}.</Text>
          </View>
        ) : (
          <>
            <FormError message={problem} />
            <Button
              label={`Pay ${formatNaira(amount, { trimZeros: true })}`}
              loading={busy}
              disabled={!online}
              onPress={pay}
            />
          </>
        )
      ) : (
        <>
          <Codes codes={[{ label: 'Invite code', value: circle.code }]} />
          <Text color="textSecondary">
            {circle.open
              ? 'People can find this circle in the public list, or you can send them this code.'
              : 'Send this code to the people you want in your circle.'}
          </Text>
        </>
      )}

      <Members circle={circle} />
      {full ? null : (
        <>
          <DemoNote
            text={act.busy === 'fill' ? 'Joining...' : 'Demo: act out other people joining.'}
            action={{ label: 'Fill it up', onPress: () => act.run('fill', () => ajo.othersJoin(circle.id)) }}
          />
          <Button
            variant="secondary"
            label={yours ? 'Close this circle' : 'Leave this circle'}
            onPress={() => setLeaving(true)}
          />
        </>
      )}
      <Sheet open={leaving} onClose={stay} title={yours ? 'Close this circle?' : 'Leave this circle?'}>
        <Text color="textSecondary">
          {yours
            ? 'Everyone who joined will be told. No money has moved.'
            : 'Your place opens for someone else. No money has moved.'}
        </Text>
        <FormError message={act.problem} />
        <Button
          label={yours ? 'Yes, close it' : 'Yes, leave'}
          loading={act.busy === 'leave'}
          onPress={leave}
        />
        <Button variant="secondary" label="Stay" onPress={stay} />
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  paid: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
  },
});
