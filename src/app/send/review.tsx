import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { DemoOutcome } from '@/components/demo-outcome';
import { Lines } from '@/components/lines';
import { Offline } from '@/components/offline';
import { StepScreen } from '@/components/step-screen';
import { Button, Card, Text } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { useTransfer } from '@/store/transfer';
import { spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

/** Step 3: everything on one page before the PIN. */
export default function ReviewScreen() {
  const online = useOnline();
  const { to, amount, fee, note, outcome, setOutcome } = useTransfer();
  if (!to || amount === 0) return <Redirect href="/send" />;

  return (
    <StepScreen
      step={3}
      steps={4}
      title="Check before you send"
      body="Money sent to the wrong person is hard to get back."
      footer={
        <Button
          label="Yes, it is correct"
          disabled={!online}
          onPress={() => router.push('/send/pin')}
        />
      }>
      <Offline />
      <Card style={styles.card}>
        <View style={styles.amount}>
          <Text variant="caption" color="textSecondary">
            You are sending
          </Text>
          <Text variant="hero" numeric numberOfLines={1} adjustsFontSizeToFit>
            {formatNaira(amount)}
          </Text>
        </View>
        <Lines
          items={[
            { label: 'To', value: to.name },
            { label: 'Bank', value: to.bank },
            { label: 'Account number', value: to.account },
            ...(note ? [{ label: 'Note', value: note }] : []),
            { label: 'Fee', value: fee ? formatNaira(fee) : 'Free' },
            { label: 'Total', value: formatNaira(amount + fee), strong: true },
          ]}
        />
      </Card>
      <DemoOutcome value={outcome} onChange={setOutcome} />
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg },
  amount: { alignItems: 'center', paddingVertical: spacing.md },
});
