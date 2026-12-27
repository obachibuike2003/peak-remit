import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { CreatePin } from '@/components/auth/create-pin';
import { DemoNote } from '@/components/demo-note';
import { Offline } from '@/components/offline';
import { StepScreen } from '@/components/step-screen';
import { PinPad } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { auth, DEMO } from '@/services/auth';
import { errorMessage } from '@/services/errors';
import { haptics } from '@/utils/haptics';

const KINDS = {
  passcode: {
    length: 6,
    demo: DEMO.passcode,
    check: auth.signIn,
    save: auth.setPasscode,
    body: '6 digits. You will use it to log in.',
  },
  PIN: {
    length: 4,
    demo: DEMO.pin,
    check: auth.checkPin,
    save: auth.setPin,
    body: '4 digits. We ask for it each time you send money. Do not use your ATM PIN.',
  },
};

/** Asks for the old passcode or PIN first, then the new one twice. */
export default function ChangeCodeScreen() {
  const { kind } = useLocalSearchParams<{ kind?: string }>();
  const noun = kind === 'PIN' ? 'PIN' : 'passcode';
  const { length, demo, check, save, body } = KINDS[noun];
  const online = useOnline();
  const [known, setKnown] = useState(false);
  const [value, setValue] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const change = async (next: string) => {
    if (busy) return;
    setError(undefined);
    setValue(next);
    if (next.length < length) return;
    if (!online) {
      setValue('');
      return setError('No internet. Connect and try again.');
    }
    setBusy(true);
    try {
      await check(next);
      setKnown(true);
    } catch (problem) {
      haptics.error();
      setError(errorMessage(problem));
      setValue('');
    }
    setBusy(false);
  };

  if (known) {
    return (
      <CreatePin
        length={length}
        noun={noun}
        title={`Choose a new ${noun}`}
        body={body}
        onDone={async (next) => {
          await save(next);
          haptics.success();
          router.dismissTo({ pathname: '/account/security', params: { changed: noun } });
        }}
      />
    );
  }
  return (
    <StepScreen
      center
      title={`Enter your ${noun}`}
      body={busy ? 'Checking...' : 'The one you use now.'}>
      <Offline />
      <PinPad value={value} onChange={change} length={length} error={error} />
      <DemoNote
        text={`Demo ${noun}: ${demo}, or the one you made.`}
        action={{ label: 'Fill it in', onPress: () => change(demo) }}
      />
    </StepScreen>
  );
}
