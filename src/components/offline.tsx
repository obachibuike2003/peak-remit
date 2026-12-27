import { FrozenBanner } from '@/components/frozen-banner';
import { OfflineBanner } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';

/** Things that stop payments: no internet, or a frozen account. Shows nothing when all is well. */
export function Offline() {
  const online = useOnline();
  return (
    <>
      {online ? null : <OfflineBanner />}
      <FrozenBanner />
    </>
  );
}
