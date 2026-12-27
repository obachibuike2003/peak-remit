import { useQueryClient } from '@tanstack/react-query';
import { type Href, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ScanRing } from '@/components/auth/scan-ring';
import { DemoNote } from '@/components/demo-note';
import { StepScreen } from '@/components/step-screen';
import { type IconName, PinPad } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { auth, DEMO } from '@/services/auth';
import { errorMessage } from '@/services/errors';
import { haptics } from '@/utils/haptics';

/** Last step of every payment: asks for the PIN, pays, then opens the result. */
export function PinStep({
  steps,
  body,
  working,
  icon,
  pay,
  result,
}: {
  steps: number;
  body: string;
  /** Title while the payment runs, such as "Sending your money". */
  working: string;
  icon: IconName;
  pay: () => Promise<{ id: string }>;
  result: (id: string) => Href;
}) {
  const online = useOnline();
  const queryClient = useQueryClient();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string>();
  const [stage, setStage] = useState<'typing' | 'checking' | 'paying'>('typing');

  const change = async (next: string) => {
    if (stage !== 'typing') return;
    setError(undefined);
    setValue(next);
    if (next.length < 4) return;
    if (!online) {
      setValue('');
      return setError('No internet. Your money has not left. Connect and try again.');
    }
    setStage('checking');
    try {
      await auth.checkPin(next);
      setStage('paying');
      const { id } = await pay();
      queryClient.invalidateQueries();
      // The steps are gone from history, so Back can never pay again.
      router.dismissAll();
      router.push(result(id));
    } catch (problem) {
      haptics.error();
      setError(errorMessage(problem));
      setValue('');
      setStage('typing');
    }
  };

  if (stage === 'paying') {
    return (
      <StepScreen
        center
        canGoBack={false}
        step={steps}
        steps={steps}
        title={working}
        body="Please wait. Do not close the app.">
        <View style={styles.ring}>
          <ScanRing icon={icon} state="scanning" />
        </View>
      </StepScreen>
    );
  }

  return (
    <StepScreen
      center
      step={steps}
      steps={steps}
      title="Enter your PIN"
      body={stage === 'checking' ? 'Checking...' : body}>
      <PinPad value={value} onChange={change} length={4} error={error} />
      <DemoNote
        text={`Demo PIN: ${DEMO.pin}, or the one you made.`}
        action={{ label: 'Fill it in', onPress: () => change(DEMO.pin) }}
      />
    </StepScreen>
  );
}

const styles = StyleSheet.create({ ring: { alignItems: 'center' } });
