import { StyleSheet, View } from 'react-native';

import { Card, Message, StatusPill, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { type BotOrder } from '@/services/types';
import { spacing } from '@/theme';
import { ago } from '@/utils/date';
import { formatNaira } from '@/utils/money';

import { StatGrid } from './stat-grid';

/** Bank payments the bot made or tried to make to sellers. */
export function TransfersView({ orders }: { orders: BotOrder[] }) {
  const { colors } = useTheme();
  const list = orders.filter(
    (o) => o.paidAt !== undefined || o.status === 'failed',
  );
  const sent = list.filter((o) => o.paidAt !== undefined);
  return (
    <>
      <StatGrid
        stats={[
          { label: 'Total', value: String(list.length) },
          { label: 'Successful', value: String(sent.length), color: 'success' },
          { label: 'Failed', value: String(list.length - sent.length), color: 'danger' },
          {
            label: 'Money sent',
            value: formatNaira(
              sent.reduce((sum, o) => sum + o.amount, 0),
              { trimZeros: true },
            ),
          },
        ]}
      />
      <Text variant="heading" accessibilityRole="header">
        All transfers
      </Text>
      {list.length === 0 ? (
        <Message
          icon="receipt-outline"
          title="No transfers yet"
          body="Payments to sellers show here."
        />
      ) : (
        <Card style={styles.card}>
          {list.map((order, i) => (
            <View
              key={order.id}
              style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
              <View style={styles.words}>
                <Text variant="label" numberOfLines={2}>
                  {order.person.name}
                </Text>
                <Text variant="caption" color="textSecondary" numeric>
                  {order.person.bank}, {order.person.account}
                </Text>
                <Text variant="caption" color="textSecondary" numeric>
                  {order.code ?? 'No code'}
                </Text>
                <Text variant="caption" color="textSecondary">
                  {ago(order.paidAt ?? order.at)}
                </Text>
              </View>
              <View style={styles.end}>
                <Text variant="label" numeric>
                  {formatNaira(order.amount, { trimZeros: true })}
                </Text>
                <StatusPill status={order.paidAt === undefined ? 'failed' : 'successful'} />
              </View>
            </View>
          ))}
        </Card>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: spacing.lg },
  row: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.md },
  words: { flex: 1, gap: 2 },
  end: { alignItems: 'flex-end', gap: spacing.xs },
});
