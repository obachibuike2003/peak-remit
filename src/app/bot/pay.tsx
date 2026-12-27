import { Redirect } from 'expo-router';

import { PinStep } from '@/components/pin-step';
import { trader } from '@/services/trader';
import { useBotDraft } from '@/store/bot';

/** PIN for a corrected order, because the money goes to new bank details. */
export default function BotPayScreen() {
  const fix = useBotDraft((s) => s.fix);
  if (!fix) return <Redirect href="/bot" />;
  const { name, bank, account } = fix.person;
  return (
    <PinStep
      steps={2}
      body={`To pay ${name}, ${bank} ${account}.`}
      working="Paying the seller"
      icon="bot-outline"
      pay={() => trader.fixAndPay(fix.id, fix.person)}
      result={() => '/bot'}
    />
  );
}
