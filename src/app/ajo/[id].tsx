import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Codes } from '@/components/codes';
import { DetailScreen } from '@/components/detail-screen';
import { FormError } from '@/components/form-error';
import { TotalCard } from '@/components/total-card';
import { Button, Card, Icon, LoadError, Skeleton, Text } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { useCheckout } from '@/hooks/use-order-form';
import { useTheme } from '@/hooks/use-theme';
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
          <Text color="textSecondary">Send this code to the people you want in your circle.</Text>
        </>
      )}

      <Text variant="heading" accessibilityRole="header">
        Who takes when
      </Text>
      <Card style={styles.card}>
        {members.map((member, i) => {
          const turn = i + 1;
          const state = !full ? '' : turn < round ? 'Taken' : turn === round ? 'Now' : 'Waiting';
          return (
            <View
              key={turn}
              accessible
              accessibilityLabel={`${turn}. ${member.name ?? 'Open place'}. ${state}`}
              style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
              <View
                style={[
                  styles.turn,
                  { backgroundColor: full && turn === round ? colors.brand : colors.brandTint },
                ]}>
                <Text
                  variant="label"
                  color={full && turn === round ? 'onBrand' : 'brandTintInk'}
                  numeric
                  chrome>
                  {turn}
                </Text>
              </View>
              <Text
                variant={member.you ? 'bodyStrong' : 'body'}
                color={member.name ? 'textPrimary' : 'textSecondary'}
                style={styles.name}>
                {member.name ?? 'Open place'}
              </Text>
              <Text variant="caption" color="textSecondary">
                {state}
              </Text>
            </View>
          );
        })}
      </Card>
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
  card: { paddingHorizontal: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  turn: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { flex: 1 },
});
