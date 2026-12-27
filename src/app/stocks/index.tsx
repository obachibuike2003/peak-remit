import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Art } from '@/components/art';
import { DetailScreen } from '@/components/detail-screen';
import { PriceChange } from '@/components/price-change';
import { TotalCard } from '@/components/total-card';
import { Card, LoadError, Message, PressableScale, Skeleton, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useStocks } from '@/services/queries';
import { type Stock } from '@/services/types';
import { radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

export default function StocksScreen() {
  const { data, isError, refetch } = useStocks();
  const owned = data?.filter((s) => s.units > 0) ?? [];
  return (
    <DetailScreen title="Stocks">
      {isError ? (
        <LoadError what="stocks" onRetry={refetch} />
      ) : !data ? (
        <Skeleton height={480} round={radius.card} />
      ) : (
        <>
          <TotalCard
            label="Your shares are worth"
            amount={owned.reduce((sum, s) => sum + s.units * s.price, 0)}
            note="Prices go up and down. You can lose money."
          />
          <Text variant="heading" accessibilityRole="header">
            Your shares
          </Text>
          {owned.length === 0 ? (
            <Message
              icon="trending-up-outline"
              title="No shares yet"
              body="Pick a company below to buy your first shares."
            />
          ) : (
            <StockList stocks={owned} owned />
          )}
          <Text variant="heading" accessibilityRole="header">
            All companies
          </Text>
          <StockList stocks={data} />
          <Text variant="caption" color="textSecondary" center>
            Demo prices. They are not real.
          </Text>
        </>
      )}
    </DetailScreen>
  );
}

function StockList({ stocks, owned = false }: { stocks: Stock[]; owned?: boolean }) {
  const { colors } = useTheme();
  return (
    <Card style={styles.card}>
      {stocks.map((stock, i) => (
        <PressableScale
          key={stock.ticker}
          accessibilityLabel={`${stock.name}, ${formatNaira(stock.price)} for one`}
          onPress={() => router.push(`/stocks/${stock.ticker}`)}
          style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
          <Art name="stocks" />
          <View style={styles.words}>
            <Text variant="label" numberOfLines={1}>
              {stock.name}
            </Text>
            <Text variant="caption" color="textSecondary">
              {owned ? `${stock.units} units` : stock.about}
            </Text>
          </View>
          <View style={styles.side}>
            <Text variant="label" numeric>
              {formatNaira(owned ? stock.units * stock.price : stock.price)}
            </Text>
            <PriceChange stock={stock} />
          </View>
        </PressableScale>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  words: { flex: 1, gap: 2 },
  side: { alignItems: 'flex-end', gap: 2 },
});
