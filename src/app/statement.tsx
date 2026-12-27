import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ChoiceChips } from '@/components/choice-chips';
import { DetailScreen } from '@/components/detail-screen';
import { FormError } from '@/components/form-error';
import { Lines } from '@/components/lines';
import { TransactionRow } from '@/components/transaction-row';
import { Button, Card, LoadError, Message, Skeleton, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/services/errors';
import { useAccount, useTransactions } from '@/services/queries';
import { radius, spacing } from '@/theme';
import { cashFlow } from '@/utils/cash-flow';
import { monthStart } from '@/utils/date';
import { statementHtml } from '@/utils/documents';
import { formatNaira } from '@/utils/money';
import { shareDocument } from '@/utils/share-document';

const PERIODS = [
  { value: 'this', label: 'This month', from: () => monthStart(), to: () => Infinity },
  { value: 'last', label: 'Last month', from: () => monthStart(-1), to: () => monthStart() },
  { value: 'three', label: 'Last 3 months', from: () => monthStart(-2), to: () => Infinity },
] as const;

export default function StatementScreen() {
  const { colors } = useTheme();
  const account = useAccount();
  const history = useTransactions();
  const [value, setValue] = useState<(typeof PERIODS)[number]['value']>('this');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const period = PERIODS.find((p) => p.value === value) ?? PERIODS[0];
  const items = history.data?.filter((t) => t.at >= period.from() && t.at < period.to());
  const totals = items && cashFlow(items);

  const share = async () => {
    if (!account.data || !items || !totals) return;
    setBusy(true);
    setProblem(null);
    try {
      await shareDocument(
        statementHtml(period.label, account.data, items, totals),
        'Share statement',
      );
    } catch (error) {
      setProblem(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <DetailScreen title="Statement">
      <ChoiceChips options={PERIODS} value={value} onChange={setValue} />
      {history.isError ? (
        <LoadError what="your statement" onRetry={history.refetch} />
      ) : !items || !totals ? (
        <Skeleton height={300} round={radius.card} />
      ) : items.length === 0 ? (
        <Message
          icon="document-text-outline"
          title="Nothing in this time"
          body="Pick another time to see your transactions."
        />
      ) : (
        <>
          <Card style={styles.card}>
            <Lines
              items={[
                { label: 'Money in', value: formatNaira(totals.moneyIn) },
                { label: 'Money out, with fees', value: formatNaira(totals.moneyOut) },
                { label: 'Transactions', value: String(items.length) },
              ]}
            />
          </Card>
          <Text variant="caption" color="textSecondary">
            Failed and reversed payments are in the list but not in the totals.
          </Text>
          <FormError message={problem} />
          <Button
            icon="share-outline"
            label="Share as PDF"
            loading={busy}
            disabled={!account.data}
            onPress={share}
          />
          <Card style={styles.card}>
            {items.map((item, i) => (
              <View
                key={item.id}
                style={i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }}>
                <TransactionRow item={item} flat />
              </View>
            ))}
          </Card>
        </>
      )}
    </DetailScreen>
  );
}

const styles = StyleSheet.create({ card: { paddingHorizontal: spacing.lg } });
