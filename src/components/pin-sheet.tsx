import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { DemoNote } from '@/components/demo-note';
import { PinPad, Sheet, Text } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { auth, DEMO } from '@/services/auth';
import { errorMessage } from '@/services/errors';
import { haptics } from '@/utils/haptics';

/** Asks for the PIN, then does `work`. Closes only when it worked. */
export function PinSheet({
  open,
  onClose,
  body,
  work,
}: {
  open: boolean;
  onClose: () => void;
  /** What the PIN is for. */
  body: string;
  work: () => Promise<unknown>;
}) {
  const online = useOnline();
  const queryClient = useQueryClient();
  const [value, setValue] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const close = () => {
    if (busy) return;
    setValue('');
    setError(undefined);
    onClose();
  };

  const change = async (next: string) => {
    if (busy) return;
    setError(undefined);
    setValue(next);
    if (next.length < 4) return;
    if (!online) {
      setValue('');
      return setError('No internet. Connect and try again.');
    }
    setBusy(true);
    try {
      await auth.checkPin(next);
      await work();
      haptics.success();
      await queryClient.invalidateQueries();
      onClose();
    } catch (problem) {
      haptics.error();
      setError(errorMessage(problem));
    }
    setValue('');
    setBusy(false);
  };

  return (
    <Sheet open={open} onClose={close} title="Enter your PIN">
      <Text color="textSecondary">{busy ? 'Please wait...' : body}</Text>
      <PinPad value={value} onChange={change} length={4} error={error} />
      <DemoNote
        text={`Demo PIN: ${DEMO.pin}, or the one you made.`}
        action={{ label: 'Fill it in', onPress: () => change(DEMO.pin) }}
      />
    </Sheet>
  );
}
