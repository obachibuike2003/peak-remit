import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { useOnline } from '@/hooks/use-online';
import { errorMessage } from '@/services/errors';

/** Runs one bot action at a time, then loads fresh data. `run` answers whether it worked. */
export function useAct() {
  const online = useOnline();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const run = async (name: string, work: () => Promise<unknown>) => {
    if (busy) return false;
    if (!online) {
      setProblem('No internet. Connect and try again.');
      return false;
    }
    setBusy(name);
    setProblem(null);
    let worked = true;
    try {
      await work();
    } catch (error) {
      worked = false;
      setProblem(errorMessage(error));
    }
    await queryClient.invalidateQueries();
    setBusy(null);
    return worked;
  };
  return { busy, problem, run, clear: () => setProblem(null) };
}

export type Act = ReturnType<typeof useAct>;
