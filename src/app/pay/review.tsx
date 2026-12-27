import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ChoiceChips } from '@/components/choice-chips';
import { DemoOutcome } from '@/components/demo-outcome';
import { Lines } from '@/components/lines';
import { Offline } from '@/components/offline';
import { StepScreen } from '@/components/step-screen';
import { Button, Card, Text } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { usePay } from '@/store/pay';
import { spacing } from '@/theme';
import { dateLabel, EVERY, firstRun } from '@/utils/date';
import { formatNaira } from '@/utils/money';

/** Step 2: everything on one page before the PIN. */
export default function PayReviewScreen() {
  const online = useOnline();
  const { order, outcome, setOutcome, every, setEvery } = usePay();
  if (!order) return <Redirect href="/" />;
  const out = order.direction === 'out';

  return (
    <StepScreen
      step={2}
      steps={3}
      title={
        every ? 'Set up auto pay' : out ? 'Check before you pay' : 'Check before you go on'
      }
      body={every ? 'We will pay this for you. You can stop it any time.' : undefined}
      footer={
        <Button
          label="Yes, it is correct"
          disabled={!online}
          onPress={() => router.push('/pay/pin')}
        />
      }>
      <Offline />
      <Card style={styles.card}>
        <View style={styles.amount}>
          <Text variant="caption" color="textSecondary">
            {every ? 'Each payment' : out ? 'You are paying' : 'You will get'}
          </Text>
          <Text variant="hero" numeric numberOfLines={1} adjustsFontSizeToFit>
            {formatNaira(order.amount)}
          </Text>
        </View>
        <Lines
          items={[
            { label: order.party ? 'To' : 'For', value: order.title },
            ...(order.party
              ? [
                  { label: 'Bank', value: order.party.bank },
                  { label: 'Account number', value: order.party.account },
                ]
              : []),
            ...order.lines,
            { label: 'Fee', value: order.fee ? formatNaira(order.fee) : 'Free' },
            {
              label: 'Total',
              value: formatNaira(order.amount + order.fee),
              strong: true,
            },
            ...(every ? [{ label: 'First payment', value: dateLabel(firstRun(every)) }] : []),
          ]}
        />
      </Card>
      {every ? (
        <View style={styles.often}>
          <Text variant="label">How often?</Text>
          <ChoiceChips options={EVERY} value={every} onChange={setEvery} />
        </View>
      ) : (
        <DemoOutcome value={outcome} onChange={setOutcome} />
      )}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg },
  often: { gap: spacing.sm },
  amount: { alignItems: 'center', paddingVertical: spacing.md },
});
