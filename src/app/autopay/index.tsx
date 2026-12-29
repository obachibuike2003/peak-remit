import { type Href, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Art, type ArtName } from '@/components/art';
import { DetailScreen } from '@/components/detail-screen';
import {
  Button,
  Card,
  Icon,
  LoadError,
  Message,
  PressableScale,
  Sheet,
  Skeleton,
  Text,
} from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useAutoPayments, useGoals } from '@/services/queries';
import { type AutoPayment } from '@/services/types';
import { radius, spacing } from '@/theme';
import { dateLabel } from '@/utils/date';
import { formatNaira } from '@/utils/money';

const KINDS: { art: ArtName; label: string; about: string; href: Href }[] = [
  { art: 'money-out', label: 'Send money', about: 'To someone you have paid before', href: '/autopay/send?auto=1' },
  { art: 'airtime', label: 'Airtime', about: 'Never run out', href: '/pay/airtime?auto=1' },
  { art: 'data', label: 'Data', about: 'Renew a plan', href: '/pay/data?auto=1' },
  { art: 'electricity', label: 'Electricity', about: 'Buy units or pay a bill', href: '/pay/electricity?auto=1' },
  { art: 'tv', label: 'Cable TV', about: 'Keep your plan on', href: '/pay/tv?auto=1' },
];

const money = (kobo: number) => formatNaira(kobo, { trimZeros: true });

export default function AutoPayScreen() {
  const { colors } = useTheme();
  const { data, isError, refetch } = useAutoPayments();
  const goals = useGoals();
  const saving = goals.data?.filter((g) => g.auto) ?? [];
  const [choosing, setChoosing] = useState(false);
  const line = { borderTopWidth: 1, borderTopColor: colors.border };

  return (
    <DetailScreen title="Auto pay">
      <Text color="textSecondary">Pay bills and people on time, without doing it yourself.</Text>
      <Button icon="add" label="New auto payment" onPress={() => setChoosing(true)} />

      <Text variant="heading" accessibilityRole="header">
        Auto payments
      </Text>
      {isError ? (
        <LoadError what="your auto payments" onRetry={refetch} />
      ) : !data ? (
        <Skeleton height={160} round={radius.card} />
      ) : data.length === 0 ? (
        <Message
          icon="repeat-outline"
          title="Nothing to pay yet"
          body="Add a payment and we will repeat it for you."
        />
      ) : (
        <Card style={styles.card}>
          {data.map((auto, i) => (
            <AutoRow key={auto.id} auto={auto} style={i > 0 && line} />
          ))}
        </Card>
      )}

      {saving.length > 0 ? (
        <>
          <Text variant="heading" accessibilityRole="header">
            Automatic saving
          </Text>
          <Card style={styles.card}>
            {saving.map((goal, i) => (
              <PressableScale
                key={goal.id}
                accessibilityLabel={`Automatic saving for ${goal.name}`}
                onPress={() => router.push(`/goal/auto?id=${goal.id}`)}
                style={[styles.row, i > 0 && line]}>
                <Art name="savings" />
                <View style={styles.words}>
                  <Text variant="label">{goal.name}</Text>
                  <Text variant="caption" color="textSecondary">
                    {goal.auto ? `${money(goal.auto.amount)} every ${goal.auto.every}` : ''}
                  </Text>
                </View>
                <Icon name="chevron-forward" size={18} color="brandInk" />
              </PressableScale>
            ))}
          </Card>
        </>
      ) : null}

      <Sheet open={choosing} onClose={() => setChoosing(false)} title="What should repeat?">
        <View>
          {KINDS.map((kind, i) => (
            <PressableScale
              key={kind.label}
              accessibilityLabel={`${kind.label}. ${kind.about}`}
              onPress={() => {
                setChoosing(false);
                router.push(kind.href);
              }}
              style={[styles.row, i > 0 && line]}>
              <Art name={kind.art} />
              <View style={styles.words}>
                <Text variant="label">{kind.label}</Text>
                <Text variant="caption" color="textSecondary">
                  {kind.about}
                </Text>
              </View>
              <Icon name="chevron-forward" size={18} color="brandInk" />
            </PressableScale>
          ))}
        </View>
      </Sheet>
    </DetailScreen>
  );
}

function AutoRow({ auto, style }: { auto: AutoPayment; style: object | false }) {
  const { order, every, paused, nextAt } = auto;
  const when = paused ? 'Paused' : `Next on ${dateLabel(nextAt)}`;
  return (
    <PressableScale
      accessibilityLabel={`${order.title}, ${money(order.amount)} every ${every}. ${when}`}
      onPress={() => router.push(`/autopay/${auto.id}`)}
      style={[styles.row, style]}>
      <Art name={order.service ?? 'money-out'} />
      <View style={styles.words}>
        <Text variant="label" numberOfLines={2}>
          {order.title}
        </Text>
        <Text variant="caption" color="textSecondary">
          {money(order.amount)} every {every}
        </Text>
        <View style={styles.when}>
          {paused ? <Icon name="pause-circle" size={16} color="warning" /> : null}
          <Text variant="caption" color={paused ? 'warning' : 'textPrimary'}>
            {when}
          </Text>
        </View>
      </View>
      <Icon name="chevron-forward" size={18} color="brandInk" />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  words: { flex: 1, gap: 2 },
  when: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
