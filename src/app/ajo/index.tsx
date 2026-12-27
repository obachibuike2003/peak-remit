import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Art } from '@/components/art';
import { DetailScreen } from '@/components/detail-screen';
import {
  Button,
  Card,
  Icon,
  LoadError,
  Message,
  PressableScale,
  Skeleton,
  Text,
} from '@/components/ui';
import { useCircles } from '@/services/queries';
import { type AjoCircle } from '@/services/types';
import { radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

function status(circle: AjoCircle) {
  const waiting = circle.members.filter((m) => !m.name).length;
  if (waiting > 0) return `Waiting for ${waiting} more ${waiting === 1 ? 'person' : 'people'}`;
  return circle.paid ? 'You have paid this round' : 'Your payment is due';
}

export default function AjoScreen() {
  const { data, isError, refetch } = useCircles();
  return (
    <DetailScreen title="Ajo">
      <Text color="textSecondary">
        Everyone pays the same amount. Each round, one person takes it all.
      </Text>
      <Button icon="add" label="Start a circle" onPress={() => router.push('/ajo/new')} />
      {isError ? (
        <LoadError what="your circles" onRetry={refetch} />
      ) : !data ? (
        [0, 1].map((i) => <Skeleton key={i} height={96} round={radius.card} />)
      ) : data.length === 0 ? (
        <Message icon="people-outline" title="No circles yet" body="Start one with people you trust." />
      ) : (
        data.map((circle) => (
          <PressableScale
            key={circle.id}
            accessibilityLabel={`${circle.name}. ${status(circle)}`}
            onPress={() => router.push(`/ajo/${circle.id}`)}>
            <Card style={styles.card}>
              <Art name="ajo" />
              <View style={styles.words}>
                <Text variant="bodyStrong" numberOfLines={1}>
                  {circle.name}
                </Text>
                <Text variant="caption" color="textSecondary">
                  {formatNaira(circle.amount, { trimZeros: true })} every {circle.every},{' '}
                  {circle.members.length} people
                </Text>
                <Text variant="caption">{status(circle)}</Text>
              </View>
              <Icon name="chevron-forward" size={18} color="brandInk" />
            </Card>
          </PressableScale>
        ))
      )}
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  words: { flex: 1, gap: 2 },
});
