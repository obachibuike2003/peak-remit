import { StyleSheet, View } from 'react-native';

import { Card, Text } from '@/components/ui';
import { usePreferences } from '@/store/preferences';
import { spacing } from '@/theme';
import { type CashFlow } from '@/utils/cash-flow';
import { formatNaira } from '@/utils/money';

/** Money in and out of the business this month, side by side. */
export function MonthTotals({ flow }: { flow: CashFlow }) {
  const balanceHidden = usePreferences((s) => s.balanceHidden);
  return (
    <View style={styles.totals}>
      {[
        { label: 'In this month', amount: flow.moneyIn },
        { label: 'Out this month', amount: flow.moneyOut },
      ].map(({ label, amount }) => (
        <Card key={label} style={styles.total}>
          <Text variant="caption" color="textSecondary">
            {label}
          </Text>
          <Text variant="bodyStrong" numeric numberOfLines={1} adjustsFontSizeToFit>
            {balanceHidden ? '\u20A6 \u2022\u2022\u2022\u2022\u2022\u2022' : formatNaira(amount)}
          </Text>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  totals: { flexDirection: 'row', gap: spacing.md },
  total: { flex: 1, padding: spacing.lg, gap: spacing.xs },
});
