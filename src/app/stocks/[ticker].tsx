import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { DetailScreen } from '@/components/detail-screen';
import { LineChart } from '@/components/line-chart';
import { Lines } from '@/components/lines';
import { PriceChange } from '@/components/price-change';
import { Button, Card, LoadError, Skeleton, Text } from '@/components/ui';
import { useStock } from '@/services/queries';
import { radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

export default function StockScreen() {
  const { ticker } = useLocalSearchParams<{ ticker: string }>();
  const { data, isError, refetch } = useStock(ticker);
  return (
    <DetailScreen title={data?.name ?? 'Stock'}>
      {isError ? (
        <LoadError what="this company" onRetry={refetch} />
      ) : !data ? (
        <Skeleton height={420} round={radius.card} />
      ) : (
        <>
          <View style={styles.top}>
            <Text variant="caption" color="textSecondary">
              Price of one unit
            </Text>
            <Text variant="hero" numeric>
              {formatNaira(data.price)}
            </Text>
            <PriceChange stock={data} />
          </View>
          <Card style={styles.chart}>
            <LineChart
              data={data.history}
              label={`Price over 12 weeks, from ${formatNaira(data.history[0] ?? 0)} to ${formatNaira(data.price)}`}
            />
            <Text variant="caption" color="textSecondary" center>
              Last 12 weeks (demo prices)
            </Text>
          </Card>
          <Card style={styles.card}>
            <Lines
              items={[
                { label: 'What they do', value: data.about },
                { label: 'You own', value: `${data.units} units` },
                { label: 'Worth', value: formatNaira(data.units * data.price) },
              ]}
            />
          </Card>
          <Button label="Buy" onPress={() => router.push(`/stocks/trade?ticker=${ticker}`)} />
          {data.units > 0 ? (
            <Button
              variant="secondary"
              label="Sell"
              onPress={() => router.push(`/stocks/trade?ticker=${ticker}&way=sell`)}
            />
          ) : null}
        </>
      )}
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', gap: spacing.xs },
  chart: { padding: spacing.lg, gap: spacing.sm },
  card: { paddingHorizontal: spacing.lg },
});
