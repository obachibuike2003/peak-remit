import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BarChart } from '@/components/bar-chart';
import { CardShine } from '@/components/card-shine';
import { ChoiceChips } from '@/components/choice-chips';
import { Card, Icon, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { formatUsdt } from '@/services/trader';
import { type BotOrder, type BotOrderStatus } from '@/services/types';
import { elevation, radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';
import { type Period, PERIODS, periodSlots } from '@/utils/period';

import { orderLook } from './status';

const BREAKDOWN: BotOrderStatus[] = ['completed', 'awaiting', 'failed', 'cancelled'];

/** How much the bot has bought today, this week or this month. */
export function InsightsView({ orders }: { orders: BotOrder[] }) {
  const { colors } = useTheme();
  const [period, setPeriod] = useState<Period>('week');
  const [money, setMoney] = useState<'ngn' | 'usdt'>('ngn');

  const slots = periodSlots(period);
  const from = slots[0]?.from ?? 0;
  const until = slots[slots.length - 1]?.until ?? 0;
  const inside = orders.filter((o) => o.at >= from && o.at < until);
  const size = (o: BotOrder) => (money === 'ngn' ? o.amount : o.usdt);
  const sum = (list: BotOrder[]) => list.reduce((total, o) => total + size(o), 0);
  const show = (units: number) =>
    money === 'ngn' ? formatNaira(units, { trimZeros: true }) : `${formatUsdt(units)} USDT`;

  const paid = inside.filter((o) => o.paidAt !== undefined);

  return (
    <>
      <ChoiceChips options={PERIODS} value={period} onChange={setPeriod} />
      <ChoiceChips
        options={[
          { value: 'ngn', label: 'Naira' },
          { value: 'usdt', label: 'USDT' },
        ]}
        value={money}
        onChange={setMoney}
      />

      <View style={[styles.hero, elevation.high, { backgroundColor: colors.brand }]}>
        <CardShine />
        <Text variant="label" color="onBrand">
          Total bought
        </Text>
        <Text variant="hero" color="onBrand" numeric chrome numberOfLines={1} adjustsFontSizeToFit>
          {show(sum(paid))}
        </Text>
      </View>

      <Card style={styles.chart}>
        <Text variant="heading">{period === 'today' ? 'Through the day' : 'Bought over time'}</Text>
        {paid.length ? (
          <BarChart
            label="Bought"
            format={show}
            data={slots.map((slot) => ({
              month: slot.label,
              amount: sum(paid.filter((o) => o.at >= slot.from && o.at < slot.until)),
            }))}
          />
        ) : (
          <Text color="textSecondary">Nothing bought in this time yet.</Text>
        )}
      </Card>

      <Text variant="heading" accessibilityRole="header">
        Orders
      </Text>
      <Card style={styles.list}>
        {BREAKDOWN.map((status, i) => {
          const list = inside.filter((o) => o.status === status);
          const look = orderLook[status];
          return (
            <View
              key={status}
              accessible
              accessibilityLabel={`${look.label}: ${list.length} orders, ${show(sum(list))}`}
              style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
              <Icon name={look.icon} size={24} color={look.color} />
              <View style={styles.words}>
                <Text variant="label">{look.label}</Text>
                <Text variant="caption" color="textSecondary">
                  {list.length} {list.length === 1 ? 'order' : 'orders'}
                </Text>
              </View>
              <Text variant="label" numeric>
                {show(sum(list))}
              </Text>
            </View>
          );
        })}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.card, padding: spacing.xl, gap: spacing.xs },
  chart: { padding: spacing.lg, gap: spacing.lg },
  list: { paddingHorizontal: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  words: { flex: 1, gap: 2 },
});
