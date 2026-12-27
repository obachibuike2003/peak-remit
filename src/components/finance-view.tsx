import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Art } from '@/components/art';
import { SectionHeading } from '@/components/section-heading';
import { findService } from '@/components/service-catalog';
import { Card, Message, ProgressBar, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { usePreferences } from '@/store/preferences';
import { spacing } from '@/theme';
import { type CashFlow } from '@/utils/cash-flow';
import { formatNaira } from '@/utils/money';

/** Where the money went this month. */
export function FinanceView({ flow }: { flow: CashFlow }) {
  const { colors } = useTheme();
  const balanceHidden = usePreferences((s) => s.balanceHidden);
  if (flow.spending.length === 0) {
    return (
      <Message
        icon="pie-chart-outline"
        title="No spending yet"
        body="When you spend money, you will see where it went here."
      />
    );
  }
  return (
    <>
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
      <SectionHeading
        title="Where your money went"
        action="Budget"
        actionLabel="Open your budget and limits"
        onPress={() => router.push('/budget')}
      />
      <Card style={styles.card}>
        {flow.spending.map(({ id, amount }, index) => {
          const label = id === 'transfers' ? 'Transfers' : (findService(id)?.label ?? id);
          const percent = Math.round((amount / flow.spent) * 100);
          return (
            <View
              key={id}
              style={[
                styles.row,
                index > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
              ]}>
              <Art name={id === 'transfers' ? 'money-out' : id} />
              <View style={styles.main}>
                <View style={styles.between}>
                  <Text variant="label">{label}</Text>
                  <Text variant="label" numeric>
                    {formatNaira(amount, { trimZeros: true })}
                  </Text>
                </View>
                <ProgressBar percent={percent} label={`${label} share of spending`} />
                <Text variant="caption" color="textSecondary">
                  {percent < 1 ? 'Less than 1' : percent}% of spending
                </Text>
              </View>
            </View>
          );
        })}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  totals: { flexDirection: 'row', gap: spacing.md },
  total: { flex: 1, padding: spacing.lg, gap: spacing.xs },
  card: { paddingHorizontal: spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  main: { flex: 1, gap: 6 },
  between: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
});
