import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { DemoNote } from '@/components/demo-note';
import { DetailScreen } from '@/components/detail-screen';
import { DisputePill } from '@/components/dispute-row';
import { FormError } from '@/components/form-error';
import { Lines } from '@/components/lines';
import { Button, Card, Icon, LoadError, Skeleton, Text } from '@/components/ui';
import { useAct } from '@/hooks/use-act';
import { useTheme } from '@/hooks/use-theme';
import { useDispute } from '@/services/queries';
import { support } from '@/services/support';
import { type DisputeStatus } from '@/services/types';
import { radius, spacing } from '@/theme';
import { dayLabel, timeLabel } from '@/utils/date';
import { formatNaira } from '@/utils/money';

const STEPS: { id: DisputeStatus; title: string; next: string }[] = [
  { id: 'received', title: 'We got your report', next: '' },
  { id: 'checking', title: 'We are checking it', next: 'Usually within 2 hours' },
  { id: 'resolved', title: 'Finished', next: 'Usually within 2 days' },
];

export default function DisputeScreen() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isError, refetch } = useDispute(id);
  const act = useAct();
  return (
    <DetailScreen title="Your report">
      {isError ? (
        <LoadError what="this report" onRetry={refetch} />
      ) : !data ? (
        <Skeleton height={360} round={radius.card} />
      ) : (
        <>
          <View style={styles.top}>
            <Text variant="hero" numeric numberOfLines={1} adjustsFontSizeToFit>
              {formatNaira(data.amount, { signed: true })}
            </Text>
            <DisputePill status={data.status} />
          </View>

          <Card style={styles.card}>
            {STEPS.map((step, i) => {
              const at = data.times[step.id];
              const last = i === STEPS.length - 1;
              return (
                <View key={step.id} style={styles.step}>
                  <View style={styles.track}>
                    <View
                      style={[
                        styles.dot,
                        at
                          ? { backgroundColor: colors.brand, borderColor: colors.brand }
                          : { borderColor: colors.borderStrong },
                      ]}>
                      {at ? <Icon name="checkmark" size={14} color="onBrand" /> : null}
                    </View>
                    {last ? null : (
                      <View style={[styles.line, { backgroundColor: colors.track }]} />
                    )}
                  </View>
                  <View
                    accessible
                    accessibilityLabel={`${step.title}, ${at ? `done, ${dayLabel(at)}` : `not yet. ${step.next}`}`}
                    style={styles.words}>
                    <Text variant="label" color={at ? 'textPrimary' : 'textSecondary'}>
                      {step.title}
                    </Text>
                    <Text variant="caption" color="textSecondary">
                      {at ? `${dayLabel(at)}, ${timeLabel(at)}` : step.next}
                    </Text>
                    {last && data.outcome ? <Text>{data.outcome}</Text> : null}
                  </View>
                </View>
              );
            })}
          </Card>

          <Card style={styles.lines}>
            <Lines
              items={[
                { label: 'Payment', value: data.title },
                { label: 'What went wrong', value: data.reason },
                ...(data.note ? [{ label: 'Your note', value: data.note }] : []),
                { label: 'Report number', value: data.reference },
              ]}
            />
          </Card>

          <FormError message={act.problem} />
          {data.status === 'resolved' ? null : (
            <DemoNote
              text={act.busy ? 'Moving on...' : 'Demo: act out what our team does next.'}
              action={{
                label: 'Next step',
                onPress: () => act.run('next', () => support.advance(id)),
              }}
            />
          )}
          <Button
            variant="secondary"
            icon="chatbubble-ellipses-outline"
            label="Chat with us"
            onPress={() => router.push('/support/chat')}
          />
        </>
      )}
    </DetailScreen>
  );
}

const DOT = 26;
const styles = StyleSheet.create({
  top: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  card: { padding: spacing.lg },
  lines: { paddingHorizontal: spacing.lg },
  step: { flexDirection: 'row', gap: spacing.md },
  track: { alignItems: 'center', width: DOT },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: { flex: 1, width: 2, marginVertical: spacing.xs },
  words: { flex: 1, gap: 2, paddingTop: 2, paddingBottom: spacing.xl },
});
