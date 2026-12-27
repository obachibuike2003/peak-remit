import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DetailScreen } from '@/components/detail-screen';
import { FormError } from '@/components/form-error';
import { Button, Card, Icon, LoadError, Sheet, Skeleton, Text } from '@/components/ui';
import { useAct } from '@/hooks/use-act';
import { useTheme } from '@/hooks/use-theme';
import { profile } from '@/services/profile';
import { useProfile } from '@/services/queries';
import { TIERS } from '@/services/tiers';
import { type Tier } from '@/services/types';
import { radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

const LEVELS: Tier[] = [1, 2, 3];

export default function TierScreen() {
  const { colors } = useTheme();
  const { data, isError, refetch } = useProfile();
  const act = useAct();
  const [open, setOpen] = useState(false);

  const upgrade = async () => {
    if (await act.run('upgrade', profile.upgrade)) setOpen(false);
  };

  return (
    <DetailScreen title="Account level">
      <Text color="textSecondary" center>
        A higher level lets you send more each day.
      </Text>
      {isError ? (
        <LoadError what="your account level" onRetry={refetch} />
      ) : !data ? (
        <Skeleton height={330} round={radius.card} />
      ) : (
        <>
          {LEVELS.map((level) => {
            const { name, dayLimit, needs } = TIERS[level];
            const done = level <= data.tier;
            const current = level === data.tier;
            return (
              <Card
                key={level}
                style={[styles.level, current && { borderColor: colors.brandInk, borderWidth: 2 }]}>
                <View style={styles.row}>
                  <Icon
                    name={done ? 'checkmark-circle' : 'lock-closed-outline'}
                    size={22}
                    color={done ? 'success' : 'textSecondary'}
                  />
                  <Text variant="bodyStrong" style={styles.grow}>
                    {name}
                  </Text>
                  {current ? (
                    <Text variant="label" color="brandInk">
                      You are here
                    </Text>
                  ) : null}
                </View>
                <Text variant="heading" numeric>
                  {formatNaira(dayLimit, { trimZeros: true })} a day
                </Text>
                <Text variant="caption" color="textSecondary">
                  {needs}
                </Text>
              </Card>
            );
          })}
          {data.tier < 3 ? (
            <Button label="Upgrade to Level 3" onPress={() => setOpen(true)} />
          ) : (
            <Text color="textSecondary" center>
              You are on the highest level.
            </Text>
          )}
        </>
      )}
      <Sheet open={open} onClose={() => setOpen(false)} title="Upgrade to Level 3">
        <Text color="textSecondary">
          The real app will ask for a photo of a bill with your address. This demo does not take
          documents, so we will pretend you sent one.
        </Text>
        <FormError message={act.problem} />
        <Button label="Use a demo bill" loading={act.busy === 'upgrade'} onPress={upgrade} />
        <Button variant="secondary" label="Not now" onPress={() => setOpen(false)} />
      </Sheet>
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  level: { padding: spacing.lg, gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  grow: { flex: 1 },
});
