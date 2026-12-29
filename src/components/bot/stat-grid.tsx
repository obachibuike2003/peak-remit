import { StyleSheet, View } from 'react-native';

import { Card, Text } from '@/components/ui';
import { type ColorName, spacing } from '@/theme';

export interface Stat {
  label: string;
  value: string;
  color?: ColorName;
}

/** Four small numbers, two in a row. */
export function StatGrid({ stats }: { stats: Stat[] }) {
  return (
    <View style={styles.grid}>
      {stats.map(({ label, value, color }) => (
        <View key={label} style={styles.cell}>
          <Card style={styles.card}>
            <View accessible accessibilityLabel={`${label}: ${value}`}>
              <Text variant="caption" color="textSecondary" numberOfLines={2}>
                {label}
              </Text>
              <Text variant="heading" color={color} numeric numberOfLines={1} adjustsFontSizeToFit>
                {value}
              </Text>
            </View>
          </Card>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -spacing.sm / 2 },
  cell: { width: '50%', padding: spacing.sm / 2 },
  card: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
});
