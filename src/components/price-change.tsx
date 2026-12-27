import { StyleSheet, View } from 'react-native';

import { Icon, Text } from '@/components/ui';
import { type Stock } from '@/services/types';
import { spacing } from '@/theme';

/** Change over the chart, with an arrow so colour is not the only signal. */
export function PriceChange({ stock }: { stock: Stock }) {
  const first = stock.history[0] ?? stock.price;
  const change = ((stock.price - first) / first) * 100;
  const up = change >= 0;
  const color = up ? 'success' : 'danger';
  return (
    <View
      accessible
      accessibilityLabel={`${up ? 'Up' : 'Down'} ${Math.abs(change).toFixed(1)} percent`}
      style={styles.row}>
      <Icon name={up ? 'caret-up' : 'caret-down'} size={14} color={color} />
      <Text variant="caption" color={color} numeric>
        {Math.abs(change).toFixed(1)}%
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
