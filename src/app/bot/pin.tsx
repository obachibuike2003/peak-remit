import { Redirect } from 'expo-router';

import { PinStep } from '@/components/pin-step';
import { useTrader } from '@/services/queries';
import { trader } from '@/services/trader';

/** The PIN lets the bot pay orders from the balance until it is stopped. */
export default function BotPinScreen() {
  const { data } = useTrader();
  if (data && !data.connected) return <Redirect href="/bot/connect" />;
  return (
    <PinStep
      steps={1}
      body="To turn the bot on. It will pay your Bybit orders from your balance until you stop it."
      working="Starting the bot"
      icon="bot-outline"
      pay={trader.start}
      result={() => '/bot'}
    />
  );
}
