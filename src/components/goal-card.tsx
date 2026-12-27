import { StyleSheet, View } from 'react-native';

import { Art } from '@/components/art';
import {
  Card,
  Icon,
  Panel,
  PressableScale,
  ProgressBar,
  Skeleton,
  Text,
} from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { type Goal } from '@/services/types';
import { radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

export const goalPercent = (goal: Goal) => Math.floor((goal.saved / goal.target) * 100);

export function GoalProgress({ goal }: { goal: Goal }) {
  const percent = goalPercent(goal);
  return (
    <View style={styles.progress}>
      <View style={styles.between}>
        <Text variant="label" numeric>
          {formatNaira(goal.saved, { trimZeros: true })}
        </Text>
        <Text variant="label" color="textSecondary" numeric>
          {formatNaira(goal.target, { trimZeros: true })}
        </Text>
      </View>
      <ProgressBar percent={percent} label={`${goal.name} progress`} />
      <View style={styles.between}>
        <Text variant="caption">{goal.timeLeft}</Text>
        <Text variant="caption" numeric>
          {percent}%
        </Text>
      </View>
    </View>
  );
}

export function GoalCard({ goal, onPress }: { goal: Goal; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <PressableScale
      accessibilityLabel={`${goal.name}, ${goalPercent(goal)} percent saved, ${goal.timeLeft}`}
      onPress={onPress}>
      <Card>
        <View style={styles.header}>
          <Art name={goal.kind} />
          <Text variant="bodyStrong" numberOfLines={1} style={styles.name}>
            {goal.name}
          </Text>
          <View
            style={[
              styles.chevron,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}>
            <Icon name="chevron-forward" size={18} color="brandInk" />
          </View>
        </View>
        <Panel>
          <GoalProgress goal={goal} />
        </Panel>
      </Card>
    </PressableScale>
  );
}

export function GoalCardSkeleton() {
  return (
    <Card>
      <View style={styles.header}>
        <Skeleton width={42} height={42} round={radius.md} />
        <Skeleton width="50%" />
      </View>
      <Panel style={styles.progress}>
        <Skeleton width="100%" />
        <Skeleton height={5} />
        <Skeleton width="60%" />
      </Panel>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.sm },
  name: { flex: 1 },
  chevron: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progress: { gap: spacing.sm },
  between: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
});
