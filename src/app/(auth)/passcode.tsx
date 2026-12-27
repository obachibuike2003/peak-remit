import { router, useLocalSearchParams } from 'expo-router';

import { CreatePin } from '@/components/auth/create-pin';
import { auth } from '@/services/auth';

/** The 6-digit passcode for logging in. */
export default function PasscodeScreen() {
  const { purpose } = useLocalSearchParams<{ purpose?: 'signup' | 'reset' }>();
  const reset = purpose === 'reset';
  return (
    <CreatePin
      length={6}
      noun="passcode"
      step={reset ? undefined : 5}
      title={reset ? 'Choose a new passcode' : 'Create your passcode'}
      body="6 digits. You will use it to log in. Do not use your ATM PIN."
      onDone={async (passcode) => {
        await auth.setPasscode(passcode);
        if (reset) router.dismissTo({ pathname: '/sign-in', params: { changed: '1' } });
        else router.push('/pin');
      }}
    />
  );
}
