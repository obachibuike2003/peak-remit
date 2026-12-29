import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { DemoNote } from '@/components/demo-note';
import { DetailScreen } from '@/components/detail-screen';
import { DisputePill } from '@/components/dispute-row';
import { FormError } from '@/components/form-error';
import { Lines } from '@/components/lines';
import { Timeline } from '@/components/timeline';
import { Button, Card, LoadError, Skeleton, Text } from '@/components/ui';
import { useAct } from '@/hooks/use-act';
import { useDispute } from '@/services/queries';
import { support } from '@/services/support';
import { type DisputeStatus } from '@/services/types';
import { radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

const STEPS: { id: DisputeStatus; title: string; next: string }[] = [
  { id: 'received', title: 'We got your report', next: '' },
  { id: 'checking', title: 'We are checking it', next: 'Usually within 2 hours' },
  { id: 'resolved', title: 'Finished', next: 'Usually within 2 days' },
];

export default function DisputeScreen() {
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
            <Timeline
              steps={STEPS.map(({ id: step, title, next }) => ({
                title,
                next,
                at: data.times[step],
                note: step === 'resolved' ? data.outcome : undefined,
              }))}
            />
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

const styles = StyleSheet.create({
  top: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  card: { padding: spacing.lg },
  lines: { paddingHorizontal: spacing.lg },
});
