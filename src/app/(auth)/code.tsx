import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { StepScreen } from '@/components/step-screen';
import { CodeBoxes } from '@/components/auth/code-boxes';
import { DemoNote } from '@/components/demo-note';
import { FormError } from '@/components/form-error';
import { Button } from '@/components/ui';
import { auth, DEMO } from '@/services/auth';
import { errorMessage } from '@/services/errors';
import { usePreferences } from '@/store/preferences';
import { useSession } from '@/store/session';
import { haptics } from '@/utils/haptics';
import { maskPhone } from '@/utils/phone';

const RESEND_SECONDS = 30;

/** One-time code for sign up, a new phone, or a forgotten passcode. */
export default function CodeScreen() {
  const { purpose } = useLocalSearchParams<{ purpose?: 'signup' | 'device' | 'reset' }>();
  const { phone, signIn, setCodeChecked } = useSession();
  const setKnownDevice = usePreferences((s) => s.setKnownDevice);
  const [code, setCode] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (seconds === 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const check = async (entered: string) => {
    setBusy(true);
    try {
      await auth.checkCode(entered);
      if (purpose === 'device') {
        setKnownDevice(true);
        signIn();
        return;
      }
      setCodeChecked();
      // The next screens exist only after the layout has rendered again.
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (purpose === 'reset') {
        router.replace({ pathname: '/passcode', params: { purpose: 'reset' } });
      } else {
        router.replace('/identity');
      }
    } catch (error) {
      haptics.error();
      setProblem(errorMessage(error));
      setCode('');
    } finally {
      setBusy(false);
    }
  };

  const change = (next: string) => {
    if (busy) return;
    setProblem(null);
    setCode(next);
    if (next.length === 6) check(next);
  };

  const resend = async () => {
    setProblem(null);
    setCode('');
    setSeconds(RESEND_SECONDS);
    try {
      await auth.sendCode();
    } catch (error) {
      setProblem(errorMessage(error));
      setSeconds(0);
    }
  };

  const sentTo = `We sent 6 digits to ${phone ? maskPhone(phone) : DEMO.phoneHint}.`;

  return (
    <StepScreen
      step={purpose === 'device' || purpose === 'reset' ? undefined : 2}
      title={purpose === 'device' ? 'This is a new phone' : 'Enter the code'}
      body={purpose === 'device' ? `${sentTo} Enter them to keep your account safe.` : sentTo}
      footer={
        <>
          <Button
            label="Continue"
            loading={busy}
            disabled={code.length < 6 && !busy}
            onPress={() => check(code)}
          />
          <Button
            variant="secondary"
            label={seconds > 0 ? `Send again in ${seconds}s` : 'Send code again'}
            disabled={seconds > 0 || busy}
            onPress={resend}
          />
        </>
      }>
      <CodeBoxes value={code} onChange={change} error={problem !== null} editable={!busy} />
      <FormError message={problem} />
      <DemoNote
        text={`Demo: no SMS is sent. Use ${DEMO.code}.`}
        action={{ label: 'Fill it in', onPress: () => change(DEMO.code) }}
      />
    </StepScreen>
  );
}
