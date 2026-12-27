import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Art } from '@/components/art';
import { DemoNote } from '@/components/demo-note';
import { DetailScreen } from '@/components/detail-screen';
import { FormError } from '@/components/form-error';
import { Lines } from '@/components/lines';
import { TransactionRow } from '@/components/transaction-row';
import { Button, Card, LoadError, Sheet, Skeleton, Text } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { useTheme } from '@/hooks/use-theme';
import { autopay } from '@/services/autopay';
import { errorMessage } from '@/services/errors';
import { useAutoPayment, useTransactions } from '@/services/queries';
import { type AutoPayment } from '@/services/types';
import { radius, spacing } from '@/theme';
import { dateLabel } from '@/utils/date';
import { formatNaira } from '@/utils/money';

export default function AutoPaymentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isError, refetch } = useAutoPayment(id);
  return (
    <DetailScreen title="Auto payment">
      {isError ? (
        <LoadError what="this auto payment" onRetry={refetch} />
      ) : data ? (
        <AutoBody auto={data} />
      ) : (
        <Skeleton height={400} round={radius.card} />
      )}
    </DetailScreen>
  );
}

function AutoBody({ auto }: { auto: AutoPayment }) {
  const { colors } = useTheme();
  const online = useOnline();
  const queryClient = useQueryClient();
  const history = useTransactions();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { order, every, paused, nextAt, paidIds } = auto;
  const paid = history.data?.filter((t) => paidIds.includes(t.id)) ?? [];

  const act = async (work: () => Promise<unknown>, after?: () => void) => {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    try {
      await work();
      after?.();
      await queryClient.invalidateQueries();
    } catch (error) {
      setProblem(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <View style={styles.top}>
        <Art name={order.service ?? 'money-out'} size={64} />
        <Text variant="hero" numeric numberOfLines={1} adjustsFontSizeToFit>
          {formatNaira(order.amount)}
        </Text>
        <Text color="textSecondary" center>
          {order.title}, every {every}
        </Text>
      </View>

      <Card style={styles.card}>
        <Lines
          items={[
            { label: 'Status', value: paused ? 'Paused' : 'On' },
            ...(paused ? [] : [{ label: 'Next payment', value: dateLabel(nextAt) }]),
            ...(order.party
              ? [
                  { label: 'Bank', value: order.party.bank },
                  { label: 'Account number', value: order.party.account },
                ]
              : []),
            ...order.lines,
            { label: 'Fee', value: order.fee ? formatNaira(order.fee) : 'Free' },
          ]}
        />
      </Card>

      <FormError message={problem} />
      {paused ? null : (
        <DemoNote
          text="Demo: this does not run by itself."
          action={{
            label: busy ? 'Working...' : 'Pay now',
            onPress: () => {
              if (online) act(() => autopay.runNow(auto.id));
              else setProblem('No internet. Connect and try again.');
            },
          }}
        />
      )}
      <Button
        icon={paused ? 'play' : 'pause'}
        label={paused ? 'Start again' : 'Pause'}
        disabled={busy || !online}
        onPress={() => act(() => autopay.setPaused(auto.id, !paused))}
      />
      <Button
        variant="secondary"
        icon="trash-outline"
        label="Delete"
        disabled={busy || !online}
        onPress={() => setDeleting(true)}
      />

      <Text variant="heading" accessibilityRole="header">
        Payments made
      </Text>
      {history.isError ? (
        <LoadError what="the payments" onRetry={history.refetch} />
      ) : !history.data ? (
        <Skeleton height={76} round={radius.card} />
      ) : paid.length === 0 ? (
        <Text color="textSecondary">Nothing yet. Payments will show here.</Text>
      ) : (
        <Card style={styles.card}>
          {paid.map((item, i) => (
            <View
              key={item.id}
              style={i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }}>
              <TransactionRow item={item} flat />
            </View>
          ))}
        </Card>
      )}

      <Sheet open={deleting} onClose={() => setDeleting(false)} title="Delete this auto payment?">
        <Text color="textSecondary">
          We will stop paying it. Payments already made stay in your history.
        </Text>
        <Button
          label="Yes, delete"
          loading={busy}
          onPress={() =>
            act(
              () => autopay.remove(auto.id),
              () => {
                setDeleting(false);
                if (router.canGoBack()) router.back();
                else router.replace('/autopay');
              },
            )
          }
        />
        <Button variant="secondary" label="Keep it" onPress={() => setDeleting(false)} />
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  card: { paddingHorizontal: spacing.lg },
});
