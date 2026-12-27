import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { spacing } from '@/theme';

/** Label on the left, value on the right, with a thin line between rows. */
export function Lines({ items }: { items: { label: string; value: string; strong?: boolean }[] }) {
  const { colors } = useTheme();
  return (
    <View>
      {items.map(({ label, value, strong }, i) => (
        <View
          key={label}
          accessible
          accessibilityLabel={`${label}: ${value}`}
          style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
          <Text variant="label" color="textSecondary">
            {label}
          </Text>
          <Text variant={strong ? 'heading' : 'label'} numeric style={styles.value}>
            {value}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingVertical: spacing.md,
  },
  value: { flexShrink: 1, textAlign: 'right' },
});
