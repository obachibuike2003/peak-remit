import { StyleSheet, View } from 'react-native';

import { StepScreen } from '@/components/step-screen';
import { ScanRing } from '@/components/auth/scan-ring';
import { Button, Card, Skeleton, Text } from '@/components/ui';
import { useAccount } from '@/services/queries';
import { usePreferences } from '@/store/preferences';
import { useSession } from '@/store/session';
import { spacing } from '@/theme';

export default function SuccessScreen() {
  const signIn = useSession((s) => s.signIn);
  const setKnownDevice = usePreferences((s) => s.setKnownDevice);
  const { data } = useAccount();

  const finish = () => {
    setKnownDevice(true);
    signIn();
  };

  return (
    <StepScreen
      center
      canGoBack={false}
      title={data ? `Your account is ready, ${data.firstName}` : 'Your account is ready'}
      body="You can now send money, pay bills and save."
      footer={<Button label="Go to Home" onPress={finish} />}>
      <View style={styles.ring}>
        <ScanRing icon="checkmark" state="done" size={150} />
      </View>
      <Card style={styles.card}>
        <Text variant="caption" color="textSecondary">
          Your account number
        </Text>
        {data ? (
          <Text variant="title" numeric>
            {data.accountNumber}
          </Text>
        ) : (
          <Skeleton width={150} height={28} />
        )}
        <Text variant="caption" color="textSecondary" center>
          This is a demo account. Do not send real money to it.
        </Text>
      </Card>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  ring: { alignItems: 'center' },
  card: { alignItems: 'center', gap: spacing.xs, padding: spacing.xl },
});
