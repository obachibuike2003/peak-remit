import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { FormAmount } from '@/components/form-fields';
import { Offline } from '@/components/offline';
import { PinSheet } from '@/components/pin-sheet';
import { StepScreen } from '@/components/step-screen';
import { Button } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { cards } from '@/services/cards';
import { useCard, useProfile } from '@/services/queries';
import { levelOf } from '@/services/tiers';
import { formatNaira, type Kobo, parseNaira } from '@/utils/money';
import { amountText } from '@/utils/schema';

const schema = z.object({ amount: amountText(1_000_00) });

/** The most one card can spend in a day. It cannot be more than the account's own limit. */
export default function CardLimitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const online = useOnline();
  const { data: card } = useCard(id);
  const { data: profile } = useProfile();
  const [limit, setLimit] = useState<Kobo | null>(null);
  const { control, handleSubmit, setError } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { amount: '' },
  });
  const most = profile && levelOf('personal', profile.tier).dayLimit;

  const next = handleSubmit(({ amount }) => {
    const kobo = parseNaira(amount) ?? 0;
    if (most && kobo > most) {
      return setError('amount', {
        message: `Your account level allows up to ${formatNaira(most, { trimZeros: true })}`,
      });
    }
    setLimit(kobo);
  });

  return (
    <StepScreen
      title="Daily limit"
      body={
        card
          ? `${card.name} can spend ${formatNaira(card.dayLimit, { trimZeros: true })} a day now.`
          : 'The most this card can spend in a day.'
      }
      footer={<Button label="Save limit" onPress={next} disabled={!online || !most} />}>
      <Offline />
      <FormAmount
        control={control}
        name="amount"
        label="New limit"
        showBalance={false}
        quick={['20,000', '50,000', '100,000', '200,000']}
      />
      <PinSheet
        open={limit !== null}
        onClose={() => setLimit(null)}
        body={`To set the limit to ${formatNaira(limit ?? 0, { trimZeros: true })} a day.`}
        work={async () => {
          if (limit === null) return;
          await cards.setLimit(id, limit);
          router.back();
        }}
      />
    </StepScreen>
  );
}
