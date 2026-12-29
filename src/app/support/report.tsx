import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useForm, useWatch } from 'react-hook-form';
import { StyleSheet } from 'react-native';
import { z } from 'zod';

import { FormError } from '@/components/form-error';
import { FormInput, FormPicker } from '@/components/form-fields';
import { Offline } from '@/components/offline';
import { StepScreen } from '@/components/step-screen';
import { Button, Card, LoadError, Message, Skeleton, Text } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { errorMessage } from '@/services/errors';
import { useDisputes, useTransactions } from '@/services/queries';
import { NOT_ME, REASONS, support } from '@/services/support';
import { radius, spacing } from '@/theme';
import { dayLabel } from '@/utils/date';
import { formatNaira } from '@/utils/money';
import { pick } from '@/utils/schema';

const schema = z.object({
  payment: pick('Choose a payment'),
  reason: pick('Choose what went wrong'),
  note: z.string().trim(),
});

export default function ReportScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const online = useOnline();
  const queryClient = useQueryClient();
  const history = useTransactions();
  const disputes = useDisputes();
  const { control, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { payment: id ?? '', reason: '', note: '' },
  });
  const reason = useWatch({ control, name: 'reason' });
  const reported = new Set(disputes.data?.map((d) => d.transactionId));
  const options = (history.data ?? [])
    .filter((t) => !reported.has(t.id) && t.service !== 'escrow')
    .map((t) => ({
      value: t.id,
      label: t.title,
      detail: `${formatNaira(t.amount, { signed: true, trimZeros: true })}, ${dayLabel(t.at)}`,
    }));

  const submit = handleSubmit(async ({ payment, reason, note }) => {
    try {
      const made = await support.report(payment, reason, note);
      await queryClient.invalidateQueries({ queryKey: ['disputes'] });
      router.replace(`/support/dispute/${made.id}`);
    } catch (error) {
      setError('root', { message: errorMessage(error) });
    }
  });

  const loading = !history.data || !disputes.data;
  const failed = history.isError || disputes.isError;

  return (
    <StepScreen
      title="Report a payment"
      body="Tell us what went wrong and we will check it."
      footer={
        <>
          <FormError message={formState.errors.root?.message} />
          <Button
            label="Send report"
            onPress={submit}
            loading={formState.isSubmitting}
            disabled={!online || loading || options.length === 0}
          />
        </>
      }>
      <Offline />
      {failed ? (
        <LoadError
          what="your payments"
          onRetry={() => {
            history.refetch();
            disputes.refetch();
          }}
        />
      ) : loading ? (
        <Skeleton height={56} round={radius.md} />
      ) : options.length === 0 ? (
        <Message
          icon="receipt-outline"
          title="Nothing to report"
          body="You have no payments that can be reported."
        />
      ) : (
        <>
          <FormPicker
            control={control}
            name="payment"
            label="Payment"
            placeholder="Choose a payment"
            icon="receipt-outline"
            options={options}
          />
          <FormPicker
            control={control}
            name="reason"
            label="What went wrong?"
            placeholder="Choose what went wrong"
            icon="flag-outline"
            options={REASONS.map((label) => ({ value: label, label }))}
          />
          {reason === NOT_ME ? (
            <Card style={styles.warning}>
              <Text variant="label">Someone may be using your account.</Text>
              <Text color="textSecondary">
                Freeze it now so no more money can leave. You can unfreeze it any time.
              </Text>
              <Button
                variant="secondary"
                icon="snow-outline"
                label="Freeze my account"
                onPress={() => router.push('/account/security')}
              />
            </Card>
          ) : null}
          <FormInput
            control={control}
            name="note"
            label="Anything else? (you can skip this)"
            placeholder="Tell us more"
            maxLength={200}
            hint="Do not type your PIN, BVN or card number."
          />
        </>
      )}
    </StepScreen>
  );
}

const styles = StyleSheet.create({ warning: { padding: spacing.lg, gap: spacing.md } });
