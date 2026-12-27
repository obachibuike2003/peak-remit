import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { StepScreen } from '@/components/step-screen';
import { FormError } from '@/components/form-error';
import { ScanRing } from '@/components/auth/scan-ring';
import { Button } from '@/components/ui';
import { auth, DEMO } from '@/services/auth';
import { errorMessage } from '@/services/errors';
import { useSession } from '@/store/session';
import { maskPhone } from '@/utils/phone';

export default function ForgotPasscodeScreen() {
  const phone = useSession((s) => s.phone);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const send = async () => {
    setBusy(true);
    setProblem(null);
    try {
      await auth.sendCode();
      router.push({ pathname: '/code', params: { purpose: 'reset' } });
    } catch (error) {
      setProblem(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <StepScreen
      center
      title="Forgot your passcode?"
      body={`We will send a code to ${phone ? maskPhone(phone) : DEMO.phoneHint}. Then you can choose a new passcode.`}
      footer={<Button label="Send code" onPress={send} loading={busy} />}>
      <View style={styles.ring}>
        <ScanRing icon="lock-open-outline" state="ready" size={150} />
      </View>
      <FormError message={problem} />
    </StepScreen>
  );
}

const styles = StyleSheet.create({ ring: { alignItems: 'center' } });
