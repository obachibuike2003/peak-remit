import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { DetailsForm } from '@/components/business/details-form';
import { DetailScreen } from '@/components/detail-screen';
import { Lines } from '@/components/lines';
import { Button, Card, Icon, LoadError, ProgressBar, Skeleton, Text } from '@/components/ui';
import { useBusiness } from '@/services/queries';
import { levelOf, topLevel } from '@/services/tiers';
import { type BusinessDetails, type Tier } from '@/services/types';
import { radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

const TOP = topLevel('business').tier;
const limit = (tier: Tier) => formatNaira(levelOf('business', tier).dayLimit, { trimZeros: true });

const shown = (d: BusinessDetails) =>
  [
    { label: 'Name', value: d.name },
    { label: 'Type', value: d.type },
    { label: 'Work', value: d.work },
    { label: 'Address', value: d.address },
    { label: 'Main owner', value: d.owner && `${d.owner}, ${d.share}%` },
  ].flatMap(({ label, value }) => (value ? [{ label, value }] : []));

/** Asks for the details of the next level, one level at a time, up to Level 5. */
export default function BusinessDetailsScreen() {
  const { data, isError, refetch } = useBusiness();
  if (!data) {
    return (
      <DetailScreen title="Business details">
        {isError ? (
          <LoadError what="your business details" onRetry={refetch} />
        ) : (
          <Skeleton height={360} round={radius.card} />
        )}
      </DetailScreen>
    );
  }

  const { tier } = data;
  const next = tier < TOP ? ((tier + 1) as Tier) : null;
  const saved = shown(data);
  const level = `Level ${tier} of ${TOP}`;
  return (
    <DetailScreen title="Business details">
      <Card style={styles.card}>
        <View style={styles.row}>
          <Text variant="heading" style={styles.grow} accessibilityLiveRegion="polite">
            {level}
          </Text>
          {next ? null : <Icon name="checkmark-circle" size={26} color="success" />}
        </View>
        <ProgressBar percent={(tier / TOP) * 100} label={level} />
        <Text color="textSecondary">{`You can send ${limit(tier)} a day.`}</Text>
      </Card>

      {next ? (
        <>
          <View style={styles.words}>
            <Text variant="heading" accessibilityRole="header">
              {`Go to Level ${next}`}
            </Text>
            <Text color="textSecondary">{`Add these details to send ${limit(next)} a day.`}</Text>
          </View>
          <DetailsForm key={next} next={next} />
        </>
      ) : (
        <Text color="textSecondary" center>
          Your business is on the highest level. You have added everything.
        </Text>
      )}

      {saved.length > 0 ? (
        <>
          <Text variant="heading" accessibilityRole="header">
            What you have added
          </Text>
          <Card style={styles.lines}>
            <Lines items={saved} />
          </Card>
        </>
      ) : null}
      {next ? null : <Button label="Done" onPress={() => router.back()} />}
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center' },
  grow: { flex: 1 },
  words: { gap: spacing.xs },
  lines: { paddingHorizontal: spacing.lg },
});
