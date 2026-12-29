import { StyleSheet, View } from 'react-native';

import { DetailScreen } from '@/components/detail-screen';
import { SaleRow } from '@/components/escrow-row';
import { TotalCard } from '@/components/total-card';
import { Card, LoadError, Message, Skeleton, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { isHeld } from '@/services/escrow';
import { useSales } from '@/services/queries';
import { type Sale } from '@/services/types';
import { radius, spacing } from '@/theme';

const GROUPS: { title: string; has: (sale: Sale) => boolean }[] = [
  { title: 'To send', has: (s) => s.status === 'paid' },
  { title: 'Waiting for the buyer', has: (s) => s.status === 'sent' || s.status === 'problem' },
  { title: 'Finished', has: (s) => !isHeld(s) },
];

export default function SalesScreen() {
  const { colors } = useTheme();
  const { data, isError, refetch } = useSales();
  return (
    <DetailScreen title="Orders to deliver">
      {isError ? (
        <LoadError what="your orders" onRetry={refetch} />
      ) : !data ? (
        <Skeleton height={320} round={radius.card} />
      ) : data.length === 0 ? (
        <Message
          icon="cube-outline"
          title="No orders yet"
          body="When a buyer uses Pay on delivery with you, the order will show here."
        />
      ) : (
        <>
          <TotalCard
            label="Money waiting for you"
            amount={data.filter(isHeld).reduce((sum, sale) => sum + sale.amount, 0)}
            note="Paid when buyers say the goods came. No fee."
          />
          {GROUPS.map(({ title, has }) => {
            const found = data.filter(has);
            if (found.length === 0) return null;
            return (
              <View key={title} style={styles.group}>
                <Text variant="heading" accessibilityRole="header">
                  {title}
                </Text>
                <Card style={styles.card}>
                  {found.map((sale, i) => (
                    <View
                      key={sale.id}
                      style={i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }}>
                      <SaleRow sale={sale} />
                    </View>
                  ))}
                </Card>
              </View>
            );
          })}
        </>
      )}
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.md },
  card: { paddingHorizontal: spacing.lg },
});
