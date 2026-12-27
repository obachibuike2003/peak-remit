import { router } from 'expo-router';

import { CreatePin } from '@/components/auth/create-pin';
import { auth } from '@/services/auth';

/** The 4-digit PIN asked for before any money leaves. */
export default function PinScreen() {
  return (
    <CreatePin
      length={4}
      noun="PIN"
      step={6}
      title="Create your transaction PIN"
      body="4 digits. We ask for it each time you send money. Do not use your ATM PIN."
      onDone={async (pin) => {
        await auth.setPin(pin);
        router.dismissAll();
        router.replace('/success');
      }}
    />
  );
}
