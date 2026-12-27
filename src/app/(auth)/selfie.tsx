import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { StepScreen } from '@/components/step-screen';
import { DemoNote } from '@/components/demo-note';
import { FormError } from '@/components/form-error';
import { ScanRing, type ScanState } from '@/components/auth/scan-ring';
import { Button, Icon, type IconName, Text } from '@/components/ui';
import { auth } from '@/services/auth';
import { errorMessage } from '@/services/errors';
import { spacing } from '@/theme';
import { haptics } from '@/utils/haptics';

const TIPS: { icon: IconName; text: string }[] = [
  { icon: 'sunny-outline', text: 'Stand where there is good light' },
  { icon: 'glasses-outline', text: 'Take off glasses and caps' },
  { icon: 'happy-outline', text: 'Keep your face inside the circle' },
];

/** A drawing only. The camera is never used. */
export default function SelfieScreen() {
  const [state, setState] = useState<ScanState>('ready');
  const [problem, setProblem] = useState<string | null>(null);

  const scan = async (fail: boolean) => {
    setProblem(null);
    setState('scanning');
    try {
      await auth.checkSelfie({ fail });
      haptics.success();
      setState('done');
    } catch (error) {
      haptics.error();
      setProblem(errorMessage(error));
      setState('failed');
    }
  };

  const done = state === 'done';
  return (
    <StepScreen
      center
      step={4}
      title={done ? 'It is you' : state === 'scanning' ? 'Checking your face' : 'Take a quick selfie'}
      body={done ? 'Your selfie matches your details.' : 'This stops other people from using your name.'}
      footer={
        done ? (
          <Button
            label="Continue"
            onPress={() => router.push({ pathname: '/passcode', params: { purpose: 'signup' } })}
          />
        ) : (
          <Button
            icon="camera-outline"
            label={state === 'failed' ? 'Try again' : 'Take selfie'}
            loading={state === 'scanning'}
            onPress={() => scan(false)}
          />
        )
      }>
      <View style={styles.ring}>
        <ScanRing icon="happy-outline" state={state} />
      </View>
      <FormError message={problem} />
      {done ? null : (
        <>
          <View style={styles.tips}>
            {TIPS.map((tip) => (
              <View key={tip.icon} style={styles.tip}>
                <Icon name={tip.icon} size={22} color="brandInk" />
                <Text variant="label">{tip.text}</Text>
              </View>
            ))}
          </View>
          <DemoNote
            text="Demo: your camera is not used."
            action={
              state === 'ready'
                ? { label: 'Show a failed check', onPress: () => scan(true) }
                : undefined
            }
          />
        </>
      )}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  ring: { alignItems: 'center' },
  tips: { alignSelf: 'center', gap: spacing.md },
  tip: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
