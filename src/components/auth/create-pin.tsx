import { useState } from 'react';

import { PinPad } from '@/components/ui';
import { errorMessage } from '@/services/errors';
import { haptics } from '@/utils/haptics';
import { isWeakPin } from '@/utils/pin';

import { StepScreen } from '@/components/step-screen';

/** Choose a code, then type it again. `onDone` saves it and moves on. */
export function CreatePin({
  length,
  noun,
  title,
  body,
  step,
  onDone,
}: {
  length: number;
  /** "passcode" or "PIN". */
  noun: string;
  title: string;
  body: string;
  step?: number;
  onDone: (pin: string) => Promise<void>;
}) {
  const [first, setFirst] = useState<string | null>(null);
  const [value, setValue] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const fail = (message: string) => {
    haptics.error();
    setError(message);
    setValue('');
  };

  const change = async (next: string) => {
    if (busy) return;
    setError(undefined);
    setValue(next);
    if (next.length < length) return;

    if (first === null) {
      if (isWeakPin(next)) return fail(`That ${noun} is easy to guess. Pick another one.`);
      setFirst(next);
      return setValue('');
    }
    if (next !== first) {
      setFirst(null);
      return fail(`The two did not match. Choose your ${noun} again.`);
    }
    setBusy(true);
    try {
      await onDone(next);
    } catch (problem) {
      fail(errorMessage(problem));
    } finally {
      setBusy(false);
      setFirst(null);
      setValue('');
    }
  };

  return (
    <StepScreen
      center
      step={step}
      title={first === null ? title : `Type your ${noun} again`}
      body={busy ? 'Saving...' : first === null ? body : 'This makes sure you typed it right.'}>
      <PinPad value={value} onChange={change} length={length} error={error} />
    </StepScreen>
  );
}
