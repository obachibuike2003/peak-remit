import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Art } from '@/components/art';
import { BarChart } from '@/components/bar-chart';
import { DetailScreen } from '@/components/detail-screen';
import { FormError } from '@/components/form-error';
import {
  Button,
  Card,
  Icon,
  Input,
  LoadError,
  PressableScale,
  ProgressBar,
  Sheet,
  Skeleton,
  Text,
} from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { bank } from '@/services/bank';
import { errorMessage } from '@/services/errors';
import { useLimits, useOlderSpending, useTransactions } from '@/services/queries';
import { type BudgetId } from '@/services/types';
import { radius, spacing } from '@/theme';
import { BUDGETS, cashFlow, spentOn } from '@/utils/cash-flow';
import { lastMonths, monthStart } from '@/utils/date';
import { formatNaira, formatTyped, type Kobo, parseNaira } from '@/utils/money';

/** Warn from this share of the limit. */
const NEAR = 80;

export default function BudgetScreen() {
  const history = useTransactions();
  const older = useOlderSpending();
  const limits = useLimits();
  const [editing, setEditing] = useState<BudgetId | null>(null);

  if (history.isError || older.isError || limits.isError) {
    return (
      <DetailScreen title="Budget">
        <LoadError
          what="your budget"
          onRetry={() => {
            history.refetch();
            older.refetch();
            limits.refetch();
          }}
        />
      </DetailScreen>
    );
  }
  if (!history.data || !older.data || !limits.data) {
    return (
      <DetailScreen title="Budget">
        <Skeleton height={280} round={radius.card} />
        <Skeleton height={320} round={radius.card} />
      </DetailScreen>
    );
  }

  const start = monthStart();
  const flow = cashFlow(history.data.filter((t) => t.at >= start));
  const last = cashFlow(history.data.filter((t) => t.at >= monthStart(-1) && t.at < start));
  const amounts = [...older.data, last.spent, flow.spent];
  const chart = lastMonths().map((month, i) => ({ month, amount: amounts[i] ?? 0 }));
  const budgets = BUDGETS.map((budget) => ({
    ...budget,
    spent: spentOn(flow, budget.covers),
    limit: limits.data[budget.id],
  })).sort((a, b) => b.spent - a.spent);
  const open = budgets.find((b) => b.id === editing);

  return (
    <DetailScreen title="Budget">
      <Card style={styles.chart}>
        <View>
          <Text variant="caption" color="textSecondary">
            Spent this month
          </Text>
          <Text variant="hero" numeric numberOfLines={1} adjustsFontSizeToFit>
            {formatNaira(flow.spent)}
          </Text>
          <Text variant="caption" color="textSecondary">
            Savings and USDT are not counted.
          </Text>
        </View>
        <BarChart data={chart} label="Spent each month" />
      </Card>

      <Text variant="heading" accessibilityRole="header">
        Monthly limits
      </Text>
      <Text color="textSecondary">Tap one to set or change its limit.</Text>
      <Card style={styles.card}>
        {budgets.map((budget, i) => (
          <BudgetRow
            key={budget.id}
            {...budget}
            first={i === 0}
            onPress={() => setEditing(budget.id)}
          />
        ))}
      </Card>
      <Text variant="caption" color="textSecondary">
        A limit warns you. It does not stop a payment.
      </Text>

      {open ? (
        <LimitSheet
          key={open.id}
          id={open.id}
          label={open.label}
          limit={open.limit}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </DetailScreen>
  );
}

function BudgetRow({
  label,
  art,
  spent,
  limit,
  first,
  onPress,
}: (typeof BUDGETS)[number] & {
  spent: Kobo;
  limit?: Kobo;
  first: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const percent = limit ? Math.round((spent / limit) * 100) : 0;
  const over = limit !== undefined && spent > limit;
  const near = !over && percent >= NEAR;
  const money = (kobo: Kobo) => formatNaira(kobo, { trimZeros: true });
  const note = !limit
    ? 'No limit. Tap to set one.'
    : over
      ? `${money(spent - limit)} over your limit`
      : `${money(limit - spent)} left`;

  return (
    <PressableScale
      accessibilityLabel={`${label}. Spent ${money(spent)}${limit ? ` of ${money(limit)}` : ''}. ${note}`}
      onPress={onPress}
      style={[styles.row, !first && { borderTopWidth: 1, borderTopColor: colors.border }]}>
      <Art name={art} />
      <View style={styles.main}>
        <View style={styles.between}>
          <Text variant="label">{label}</Text>
          <Text variant="label" numeric>
            {money(spent)}
            {limit ? (
              <Text variant="caption" color="textSecondary" numeric>
                {' '}
                of {money(limit)}
              </Text>
            ) : null}
          </Text>
        </View>
        {limit ? <ProgressBar percent={percent} label={`${label} limit used`} /> : null}
        <View style={styles.note}>
          {over || near ? (
            <Icon
              name={over ? 'alert-circle' : 'warning'}
              size={16}
              color={over ? 'danger' : 'warning'}
            />
          ) : null}
          <Text
            variant="caption"
            color={over ? 'danger' : near ? 'warning' : 'textSecondary'}>
            {note}
          </Text>
        </View>
      </View>
    </PressableScale>
  );
}

function LimitSheet({
  id,
  label,
  limit,
  onClose,
}: {
  id: BudgetId;
  label: string;
  limit?: Kobo;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [text, setText] = useState(limit ? formatTyped(String(limit / 100)) : '');
  const [error, setError] = useState<string>();
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async (amount?: Kobo) => {
    setBusy(true);
    setProblem(null);
    try {
      await bank.setLimit(id, amount);
      await queryClient.invalidateQueries({ queryKey: ['limits'] });
      onClose();
    } catch (reason) {
      setProblem(errorMessage(reason));
      setBusy(false);
    }
  };

  return (
    <Sheet open onClose={onClose} title={`${label} limit`}>
      <Input
        label="Most you want to spend in a month"
        placeholder="0"
        prefix={<Text variant="title">{'\u20A6'}</Text>}
        value={text}
        onChangeText={(next) => {
          setError(undefined);
          setText(formatTyped(next));
        }}
        error={error}
        keyboardType="decimal-pad"
        maxLength={14}
      />
      <FormError message={problem} />
      <Button
        label="Save limit"
        loading={busy}
        onPress={() => {
          const amount = parseNaira(text) ?? 0;
          if (amount <= 0) setError('Enter an amount');
          else save(amount);
        }}
      />
      {limit ? (
        <Button
          variant="secondary"
          label="Remove limit"
          disabled={busy}
          onPress={() => save(undefined)}
        />
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  chart: { padding: spacing.lg, gap: spacing.xl },
  card: { paddingHorizontal: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  main: { flex: 1, gap: 6 },
  between: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: spacing.md },
  note: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
