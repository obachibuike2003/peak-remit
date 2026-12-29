import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { DetailScreen } from '@/components/detail-screen';
import { EscrowRow } from '@/components/escrow-row';
import { TotalCard } from '@/components/total-card';
import {
  Bubble,
  Button,
  Card,
  Icon,
  type IconName,
  LoadError,
  Skeleton,
  Text,
} from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { isHeld } from '@/services/escrow';
import { useEscrows } from '@/services/queries';
import { radius, spacing } from '@/theme';

const HOW: { icon: IconName; title: string; body: string }[] = [
  { icon: 'lock-closed-outline', title: 'You pay, we hold the money', body: 'The vendor cannot touch it yet' },
  { icon: 'bicycle-outline', title: 'The vendor sends your goods', body: 'You can follow the order here' },
  { icon: 'checkmark-done-outline', title: 'You check the goods and say yes', body: 'Only then does the vendor get paid' },
];

export default function EscrowScreen() {
  const { colors } = useTheme();
  const { data, isError, refetch } = useEscrows();
  const line = { borderTopWidth: 1, borderTopColor: colors.border };
  return (
    <DetailScreen title="Pay on delivery">
      {isError ? (
        <LoadError what="your orders" onRetry={refetch} />
      ) : !data ? (
        <Skeleton height={320} round={radius.card} />
      ) : (
        <>
          <TotalCard
            label="Money we are holding"
            amount={data.filter(isHeld).reduce((sum, order) => sum + order.amount, 0)}
            note="Vendors are paid when you say yes. No fee."
          />
          <Button icon="add" label="Pay a vendor" onPress={() => router.push('/escrow/new')} />
          {data.length > 0 ? (
            <>
              <Text variant="heading" accessibilityRole="header">
                Your orders
              </Text>
              <Card style={styles.card}>
                {data.map((order, i) => (
                  <View key={order.id} style={i > 0 && line}>
                    <EscrowRow order={order} />
                  </View>
                ))}
              </Card>
            </>
          ) : null}
          <Text variant="heading" accessibilityRole="header">
            How it works
          </Text>
          <Card style={styles.card}>
            {HOW.map(({ icon, title, body }, i) => (
              <View key={title} accessible style={[styles.row, i > 0 && line]}>
                <Bubble size={44}>
                  <Icon name={icon} size={20} color="brandInk" />
                </Bubble>
                <View style={styles.words}>
                  <Text variant="label">{title}</Text>
                  <Text variant="caption" color="textSecondary">
                    {body}
                  </Text>
                </View>
              </View>
            ))}
          </Card>
        </>
      )}
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  words: { flex: 1, gap: 2 },
});
