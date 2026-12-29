import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Art } from '@/components/art';
import { BarChart } from '@/components/bar-chart';
import { DetailHeader } from '@/components/detail-header';
import { GoalProgress } from '@/components/goal-card';
import { Offline } from '@/components/offline';
import { TransactionRow } from '@/components/transaction-row';
import {
  Button,
  Card,
  Gloss,
  Icon,
  LoadError,
  Message,
  Panel,
  PressableScale,
  Skeleton,
  Text,
} from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useGoal, useGoalTransactions } from '@/services/queries';
import { type Goal } from '@/services/types';
import { radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

const FOOTER = 56 + spacing.xxxl;

export default function GoalScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const goal = useGoal(id);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + FOOTER },
        ]}>
        <DetailHeader title="Goal details" />
        <Offline />
        {goal.data ? (
          <GoalBody goal={goal.data} />
        ) : goal.isError ? (
          <LoadError what="this goal" onRetry={goal.refetch} />
        ) : (
          <>
            <Skeleton width={56} height={56} round={radius.md} />
            <Skeleton width="60%" height={28} />
            <Skeleton height={360} round={radius.card} />
          </>
        )}
      </ScrollView>

      {goal.data ? (
        <View
          pointerEvents="box-none"
          style={[styles.footer, { bottom: insets.bottom + spacing.lg }]}>
          <Button label="Top up" icon="add" onPress={() => router.push(`/goal/move?id=${id}`)} />
        </View>
      ) : null}

    </View>
  );
}

function GoalBody({ goal }: { goal: Goal }) {
  const transactions = useGoalTransactions(goal.id);
  const total = goal.monthly.reduce((sum, m) => sum + m.amount, 0);
  const auto = goal.auto
    ? `${formatNaira(goal.auto.amount, { trimZeros: true })} every ${goal.auto.every}`
    : 'Off. Tap to set it up.';
  const average = Math.round(total / goal.monthly.length);

  return (
    <>
      <View style={styles.top}>
        <Art name={goal.kind} size={64} />
        {goal.growth > 0 ? (
        <View style={styles.growth}>
          <View style={styles.growthPill}>
            <Gloss />
            <Icon name="arrow-up-circle" size={18} color="onBrand" />
            <Text variant="label" color="onBrand" numeric>
              +{goal.growth}%
            </Text>
          </View>
          <Text variant="caption" color="textSecondary">
            Increased since {goal.growthSince}
          </Text>
        </View>
        ) : null}
      </View>

      <View style={styles.name}>
        <Text variant="title">{goal.name}</Text>
        {goal.note ? <Text color="textSecondary">{goal.note}</Text> : null}
      </View>

      <Card>
        <View style={styles.progress}>
          <GoalProgress goal={goal} />
        </View>
        {total > 0 ? (
        <Panel style={styles.analytics}>
          <View>
            <Text variant="bodyStrong">Saving analytics</Text>
            <Text variant="caption" color="textSecondary">
              Average per month{' '}
              <Text variant="label" numeric>
                {formatNaira(average, { trimZeros: true })}
              </Text>
            </Text>
          </View>
          <BarChart data={goal.monthly} />
        </Panel>
        ) : null}
      </Card>

      <PressableScale
        accessibilityLabel={`Automatic saving. ${auto}`}
        onPress={() => router.push(`/goal/auto?id=${goal.id}`)}>
        <Card style={styles.auto}>
          <Icon name="repeat-outline" size={24} color="brandInk" />
          <View style={styles.autoWords}>
            <Text variant="label">Automatic saving</Text>
            <Text variant="caption" color="textSecondary">
              {auto}
            </Text>
          </View>
          <Icon name="chevron-forward" size={18} color="brandInk" />
        </Card>
      </PressableScale>
      {goal.saved > 0 ? (
        <Button
          variant="secondary"
          label="Take money out"
          onPress={() => router.push(`/goal/move?id=${goal.id}&way=out`)}
        />
      ) : null}

      <Text variant="heading" accessibilityRole="header" style={styles.section}>
        Transactions
      </Text>
      {transactions.isError ? (
        <LoadError what="transactions" onRetry={transactions.refetch} />
      ) : !transactions.data ? (
        [0, 1].map((i) => <Skeleton key={i} height={76} round={radius.panel} />)
      ) : transactions.data.length === 0 ? (
        <Message
          icon="receipt-outline"
          title="No transactions yet"
          body="Top ups for this goal will show here."
        />
      ) : (
        transactions.data.map((item) => <TransactionRow key={item.id} item={item} showDay />)
      )}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: spacing.screen,
    gap: spacing.md,
  },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  growth: { alignItems: 'flex-end', gap: spacing.xs },
  growthPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingLeft: 5,
    paddingRight: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  name: { gap: spacing.xs, marginBottom: spacing.sm },
  progress: { padding: spacing.md },
  analytics: { gap: spacing.lg },
  auto: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  autoWords: { flex: 1, gap: 2 },
  section: { marginTop: spacing.md },
  footer: {
    position: 'absolute',
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: spacing.screen,
  },
});
