import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect, router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { ChoiceChips } from '@/components/choice-chips';
import { Offline } from '@/components/offline';
import { PersonRow } from '@/components/person-row';
import { StepScreen } from '@/components/step-screen';
import { Button, Card, Input, Text } from '@/components/ui';
import { bank } from '@/services/bank';
import { errorMessage } from '@/services/errors';
import { useAccount } from '@/services/queries';
import { usePreferences } from '@/store/preferences';
import { useTransfer } from '@/store/transfer';
import { spacing } from '@/theme';
import { youHave } from '@/utils/account-text';
import { formatNaira, formatTyped, parseNaira } from '@/utils/money';

const LEAST = 100_00;

const schema = z.object({
  amount: z.string().superRefine((text, issue) => {
    const kobo = parseNaira(text);
    if (!text) issue.addIssue({ code: 'custom', message: 'Enter an amount' });
    else if (kobo === null || kobo < LEAST) {
      issue.addIssue({
        code: 'custom',
        message: `Enter at least ${formatNaira(LEAST, { trimZeros: true })}`,
      });
    }
  }),
  note: z.string().trim(),
});

const QUICK = ['1,000', '5,000', '10,000', '20,000'].map((value) => ({
  value,
  label: `\u20A6${value}`,
}));

/** Step 2: how much, and an optional note. */
export default function AmountScreen() {
  const { to, withdrawal, amount, note, setAmount } = useTransfer();
  const account = useAccount();
  const hidden = usePreferences((s) => s.balanceHidden);
  const { control, handleSubmit, setError, setValue, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { amount: amount ? formatTyped(String(amount / 100)) : '', note },
  });

  if (!to) return <Redirect href="/send" />;

  const submit = handleSubmit(async (values) => {
    const kobo = parseNaira(values.amount) ?? 0;
    try {
      const fee = await bank.getFee(to.bank, kobo);
      if (account.data && kobo + fee > account.data.balance) {
        setError('amount', {
          message: `Not enough money. You need ${formatNaira(kobo + fee)} with the fee.`,
        });
        return;
      }
      await bank.canSend(kobo);
      setAmount(kobo, fee, values.note);
      router.push('/send/review');
    } catch (error) {
      setError('amount', { message: errorMessage(error) });
    }
  });

  return (
    <StepScreen
      step={2}
      steps={4}
      title={withdrawal ? 'Withdraw to your bank' : 'How much?'}
      footer={<Button label="Continue" onPress={submit} loading={formState.isSubmitting} />}>
      <Offline />
      <Card style={{ paddingHorizontal: spacing.lg }}>
        <PersonRow person={to} />
      </Card>
      <Controller
        control={control}
        name="amount"
        render={({ field, fieldState }) => (
          <>
            <Input
              label="Amount"
              placeholder="0"
              prefix={<Text variant="title">{'\u20A6'}</Text>}
              value={field.value}
              onChangeText={(text) => field.onChange(formatTyped(text))}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
              hint={
                account.data && !hidden
                  ? youHave(account.data)
                  : undefined
              }
              keyboardType="decimal-pad"
              maxLength={14}
              autoFocus
            />
            <ChoiceChips
              options={QUICK}
              value={field.value}
              onChange={(value) => setValue('amount', value, { shouldValidate: true })}
            />
          </>
        )}
      />
      <Controller
        control={control}
        name="note"
        render={({ field }) => (
          <Input
            label="Note (you can skip this)"
            placeholder="What is it for?"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            maxLength={40}
          />
        )}
      />
    </StepScreen>
  );
}
