import { StyleSheet, View } from 'react-native';

import { Art } from '@/components/art';
import { Lines } from '@/components/lines';
import { Card, ProgressBar, Text } from '@/components/ui';
import { type Lock } from '@/services/types';
import { spacing } from '@/theme';
import { dateLabel, percentPassed, timeLeft } from '@/utils/date';
import { formatNaira } from '@/utils/money';

export function LockCard({ lock }: { lock: Lock }) {
  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <Art name="locked-savings" />
        <View style={styles.words}>
          <Text variant="bodyStrong" numberOfLines={2}>
            {lock.name}
          </Text>
          <Text variant="caption" color="textSecondary">
            {timeLeft(lock.until)}
          </Text>
        </View>
        <Text variant="bodyStrong" numeric>
          {formatNaira(lock.amount, { trimZeros: true })}
        </Text>
      </View>
      <ProgressBar percent={percentPassed(lock.startedAt, lock.until)} label={`${lock.name} time passed`} />
      <Lines
        items={[
          { label: 'Opens on', value: dateLabel(lock.until) },
          { label: 'You will get', value: formatNaira(lock.amount + lock.interest) },
        ]}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, paddingBottom: spacing.xs, gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  words: { flex: 1, gap: 2 },
});
