import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { StepScreen } from '@/components/step-screen';
import { DemoNote } from '@/components/demo-note';
import { FormError } from '@/components/form-error';
import { ScanRing, type ScanState } from '@/components/auth/scan-ring';
import { Button, PinPad, PressableScale, Sheet, Text } from '@/components/ui';
import { auth, DEMO } from '@/services/auth';
import { errorMessage } from '@/services/errors';
import { usePreferences } from '@/store/preferences';
import { useSession } from '@/store/session';
import { hitTarget, spacing } from '@/theme';
import { haptics } from '@/utils/haptics';

/** Passcode, or a pretend fingerprint. A phone we have not seen also needs a code. */
export default function SignInScreen() {
  const { changed } = useLocalSearchParams<{ changed?: string }>();
  const signIn = useSession((s) => s.signIn);
  const { knownDevice, setKnownDevice, biometric } = usePreferences();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);

  const change = async (next: string) => {
    if (busy) return;
    setError(undefined);
    setValue(next);
    if (next.length < 6) return;
    setBusy(true);
    try {
      await auth.signIn(next);
      if (knownDevice) return signIn();
      await auth.sendCode();
      router.push({ pathname: '/code', params: { purpose: 'device' } });
    } catch (problem) {
      haptics.error();
      setError(errorMessage(problem));
    } finally {
      setBusy(false);
      setValue('');
    }
  };

  const switchAccount = () => {
    setKnownDevice(false);
    router.replace('/welcome');
  };

  return (
    <StepScreen
      center
      canGoBack={!knownDevice}
      title={knownDevice ? 'Welcome back' : 'Enter your passcode'}
      body={
        busy
          ? 'Checking...'
          : changed
            ? 'Your passcode is changed. Log in with the new one.'
            : 'Enter your 6-digit passcode.'
      }>
      <PinPad value={value} onChange={change} length={6} error={error} />
      <View style={styles.links}>
        <Link label="Forgot passcode?" onPress={() => router.push('/forgot-passcode')} />
        {knownDevice ? <Link label="Switch account" onPress={switchAccount} /> : null}
      </View>
      {knownDevice && biometric ? (
        <Button
          variant="secondary"
          icon="finger-print-outline"
          label="Use fingerprint or face"
          disabled={busy}
          onPress={() => setScanOpen(true)}
        />
      ) : null}
      <DemoNote
        text={`Demo passcode: ${DEMO.passcode}`}
        action={{ label: 'Fill it in', onPress: () => change(DEMO.passcode) }}
      />
      <Sheet open={scanOpen} onClose={() => setScanOpen(false)} title="Fingerprint or face">
        <BiometricCheck onSuccess={signIn} />
      </Sheet>
    </StepScreen>
  );
}

function BiometricCheck({ onSuccess }: { onSuccess: () => void }) {
  const [state, setState] = useState<ScanState>('ready');
  const [problem, setProblem] = useState<string | null>(null);

  const scan = async (fail: boolean) => {
    setProblem(null);
    setState('scanning');
    try {
      await auth.biometric({ fail });
      haptics.success();
      setState('done');
      setTimeout(onSuccess, 450);
    } catch (error) {
      haptics.error();
      setProblem(errorMessage(error));
      setState('failed');
    }
  };

  const busy = state === 'scanning' || state === 'done';
  return (
    <>
      <View style={styles.ring}>
        <ScanRing icon="finger-print-outline" state={state} size={140} />
      </View>
      <FormError message={problem} />
      <Button
        label={state === 'failed' ? 'Try again' : 'Scan'}
        loading={busy}
        onPress={() => scan(false)}
      />
      <DemoNote
        text="Demo: this only pretends to scan."
        action={
          state === 'ready' ? { label: 'Show a failed scan', onPress: () => scan(true) } : undefined
        }
      />
    </>
  );
}

function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <PressableScale accessibilityLabel={label} onPress={onPress} style={styles.link}>
      <Text variant="label" color="brandInk">
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  ring: { alignItems: 'center' },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: spacing.lg },
  link: { minHeight: hitTarget, justifyContent: 'center', paddingHorizontal: spacing.sm },
});
