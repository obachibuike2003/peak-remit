import { router } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Art } from '@/components/art';
import { PressableScale, StatusPill, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { type Transaction } from '@/services/types';
import { elevation, radius, spacing } from '@/theme';
import { dayLabel, timeLabel } from '@/utils/date';
import { formatNaira } from '@/utils/money';

/** `flat` drops the outline, for rows inside a card. Tapping opens the details. */
export function TransactionRow({
  item,
  flat = false,
  showDay = flat,
}: {
  item: Transaction;
  flat?: boolean;
  showDay?: boolean;
}) {
  const { colors } = useTheme();
  // On small phones or with large text, the amount goes under the name so nothing is cut off.
  const { width, fontScale } = useWindowDimensions();
  const tight = width / fontScale < 340;
  const when = showDay ? `${dayLabel(item.at)}, ${timeLabel(item.at)}` : timeLabel(item.at);
  return (
    <PressableScale
      onPress={() => router.push(`/transaction/${item.id}`)}
      accessibilityLabel={`${item.title}, ${formatNaira(item.amount, { signed: true })}, ${item.status}, ${when}`}
      style={[
        styles.row,
        !flat && [
          styles.card,
          elevation.low,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ],
      ]}>
      <Art name={item.service ?? (item.amount > 0 ? 'money-in' : 'money-out')} />
      <View style={[styles.body, tight && styles.stack]}>
        <View style={!tight && styles.main}>
          <Text variant="label">
            {item.title}
          </Text>
          <Text variant="caption" color="textSecondary">
            {item.detail}
          </Text>
          {item.status === 'successful' ? null : <StatusPill status={item.status} />}
        </View>
        <View style={tight ? styles.under : styles.end}>
          <Text
            variant="label"
            numeric
            color={item.status === 'failed' ? 'textSecondary' : 'textPrimary'}
            style={item.status === 'failed' && styles.struck}>
            {formatNaira(item.amount, { signed: true })}
          </Text>
          <Text variant="caption" color="textSecondary">
            {when}
          </Text>
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  card: { padding: spacing.lg, borderRadius: radius.panel, borderWidth: 1 },
  body: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stack: { flexDirection: 'column', alignItems: 'stretch', gap: 2 },
  under: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: spacing.sm },
  main: { flex: 1, gap: 2 },
  end: { alignItems: 'flex-end', gap: 2 },
  struck: { textDecorationLine: 'line-through' },
});
