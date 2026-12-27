import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DetailScreen } from '@/components/detail-screen';
import { FormError } from '@/components/form-error';
import { Lines } from '@/components/lines';
import { Logo } from '@/components/logo';
import { Button, Card, LoadError, Message, Skeleton, StatusPill, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/services/errors';
import { useAccount, useTransaction } from '@/services/queries';
import { radius, spacing } from '@/theme';
import { receiptHtml, transactionLines } from '@/utils/documents';
import { formatNaira } from '@/utils/money';
import { shareDocument } from '@/utils/share-document';

export default function ReceiptScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { data, isError, refetch } = useTransaction(id);
  const account = useAccount();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const share = async () => {
    if (!data || !account.data) return;
    setBusy(true);
    setProblem(null);
    try {
      await shareDocument(receiptHtml(data, account.data), 'Share receipt');
    } catch (error) {
      setProblem(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <DetailScreen title="Receipt">
      {isError || account.isError ? (
        <LoadError
          what="this receipt"
          onRetry={() => {
            refetch();
            account.refetch();
          }}
        />
      ) : !data || !account.data ? (
        <Skeleton height={420} round={radius.card} />
      ) : data.status !== 'successful' ? (
        <Message
          icon="receipt-outline"
          title="No receipt yet"
          body="You get a receipt when a payment is successful."
        />
      ) : (
        <>
          <Card style={styles.card}>
            <View style={styles.top}>
              <View style={styles.brand}>
                <Logo size={30} />
                <Text variant="heading">Peak Remit</Text>
              </View>
              <Text variant="hero" numeric numberOfLines={1} adjustsFontSizeToFit>
                {formatNaira(Math.abs(data.amount))}
              </Text>
              <View>
                <StatusPill status={data.status} />
              </View>
            </View>
            <View style={[styles.cut, { borderColor: colors.border }]} />
            <Lines items={transactionLines(data)} />
            <Text variant="caption" color="textSecondary" center style={styles.demo}>
              Demo only. No real money was moved.
            </Text>
          </Card>
          <FormError message={problem} />
          <Button icon="share-outline" label="Share as PDF" loading={busy} onPress={share} />
        </>
      )}
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.xl },
  top: { alignItems: 'center', gap: spacing.md },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  cut: { borderTopWidth: 2, borderStyle: 'dashed', marginVertical: spacing.lg },
  demo: { marginTop: spacing.md },
});
