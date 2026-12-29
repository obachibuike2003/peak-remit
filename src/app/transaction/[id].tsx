import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Art } from '@/components/art';
import { Codes } from '@/components/codes';
import { DetailScreen } from '@/components/detail-screen';
import { Lines } from '@/components/lines';
import { Button, Card, LoadError, Skeleton, StatusPill, Text } from '@/components/ui';
import { useDisputes, useTransaction } from '@/services/queries';
import { type PaymentStatus } from '@/services/types';
import { useTransfer } from '@/store/transfer';
import { radius, spacing } from '@/theme';
import { transactionLines } from '@/utils/documents';
import { formatNaira } from '@/utils/money';

const HELP: Record<PaymentStatus, string | null> = {
  successful: null,
  pending: 'This is still going through. You do not need to pay again.',
  failed: 'This did not go through. Your balance did not change.',
  reversed: 'This was cancelled. Your balance is back to what it was.',
};

export default function TransactionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isError, refetch } = useTransaction(id);
  const start = useTransfer((s) => s.start);
  const disputes = useDisputes();
  const report = disputes.data?.find((d) => d.transactionId === id);
  // Pay on delivery has its own way to report a problem.
  const escrow = data?.service === 'escrow';

  return (
    <DetailScreen title="Transaction details">
      {isError ? (
        <LoadError what="this transaction" onRetry={refetch} />
      ) : !data ? (
        <Skeleton height={380} round={radius.card} />
      ) : (
        <>
          <View style={styles.top}>
            <Art
              name={data.service ?? (data.amount > 0 ? 'money-in' : 'money-out')}
              size={64}
            />
            <Text variant="hero" numeric numberOfLines={1} adjustsFontSizeToFit>
              {formatNaira(data.amount, { signed: true })}
            </Text>
            <View style={styles.pill}>
              <StatusPill status={data.status} />
            </View>
            {HELP[data.status] ? (
              <Text color="textSecondary" center>
                {HELP[data.status]}
              </Text>
            ) : null}
          </View>
          <Card style={styles.card}>
            <Lines items={transactionLines(data)} />
          </Card>
          {data.codes ? <Codes codes={data.codes} /> : null}
          {data.status === 'successful' ? (
            <Button
              icon="receipt-outline"
              label="Get receipt"
              onPress={() => router.push(`/receipt/${data.id}`)}
            />
          ) : null}
          {data.party ? (
            <Button
              variant="secondary"
              label={data.amount > 0 ? `Send money to ${data.title}` : 'Send again'}
              onPress={() => {
                if (!data.party) return;
                start(data.party);
                router.push('/send/amount');
              }}
            />
          ) : null}
          <Button
            variant="secondary"
            label={escrow ? 'See your order' : report ? 'See your report' : 'Report a problem'}
            onPress={() =>
              router.push(
                escrow
                  ? data.amount > 0
                    ? '/sales'
                    : '/escrow'
                  : report
                    ? `/support/dispute/${report.id}`
                    : `/support/report?id=${data.id}`,
              )
            }
          />
        </>
      )}
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md },
  pill: { alignItems: 'center' },
  card: { paddingHorizontal: spacing.lg },
});
