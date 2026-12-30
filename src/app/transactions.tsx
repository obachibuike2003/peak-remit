import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, SectionList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DetailHeader } from '@/components/detail-header';
import { Offline } from '@/components/offline';
import { MonthTotals } from '@/components/month-totals';
import { TransactionRow } from '@/components/transaction-row';
import { Button, Gloss, Input, LoadError, Message, PressableScale, Skeleton, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useTransactions } from '@/services/queries';
import { type Transaction } from '@/services/types';
import { hitTarget, radius, spacing } from '@/theme';
import { cashFlow } from '@/utils/cash-flow';
import { dayLabel, monthStart } from '@/utils/date';

const FILTERS: { label: string; match: (t: Transaction) => boolean }[] = [
  { label: 'All', match: () => true },
  { label: 'Money in', match: (t) => t.amount > 0 },
  { label: 'Money out', match: (t) => t.amount < 0 },
  { label: 'Pending', match: (t) => t.status === 'pending' },
  { label: 'Failed', match: (t) => t.status === 'failed' },
  { label: 'Reversed', match: (t) => t.status === 'reversed' },
];

function groupByDay(items: Transaction[]) {
  const days = new Map<string, Transaction[]>();
  for (const item of items) {
    const day = dayLabel(item.at);
    days.set(day, [...(days.get(day) ?? []), item]);
  }
  return [...days].map(([title, data]) => ({ title, data }));
}

export default function TransactionsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { data, isError, isRefetching, refetch } = useTransactions();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const flow = useMemo(
    () => data && cashFlow(data.filter((t) => t.at >= monthStart())),
    [data],
  );
  const sections = useMemo(() => {
    const words = search.trim().toLowerCase();
    const match = FILTERS.find((f) => f.label === filter)?.match ?? (() => true);
    return groupByDay(
      (data ?? []).filter(
        (t) => match(t) && `${t.title} ${t.detail}`.toLowerCase().includes(words),
      ),
    );
  }, [data, filter, search]);

  return (
    <SectionList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xxxl },
      ]}
      sections={sections}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <TransactionRow item={item} />}
      renderSectionHeader={({ section }) => (
        <Text variant="label" color="textSecondary" accessibilityRole="header" style={styles.day}>
          {section.title}
        </Text>
      )}
      ItemSeparatorComponent={Gap}
      stickySectionHeadersEnabled={false}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshing={isRefetching}
      onRefresh={refetch}
      ListHeaderComponent={
        <View style={styles.header}>
          <DetailHeader title="Transactions" />
          <Offline />
          <Button
            variant="secondary"
            icon="document-text-outline"
            label="Get a statement"
            onPress={() => router.push('/statement')}
          />
          {flow ? (
            <MonthTotals flow={flow} />
          ) : isError ? null : (
            <Skeleton height={82} round={radius.card} />
          )}
          <Input
            label="Search"
            placeholder="Name or service"
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            returnKeyType="search"
          />
          <ScrollView
            horizontal
            keyboardShouldPersistTaps="handled"
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filters}>
            {FILTERS.map(({ label }) => {
              const on = label === filter;
              return (
                <PressableScale
                  key={label}
                  accessibilityLabel={`Show ${label}`}
                  accessibilityRole="radio"
                  aria-checked={on}
                  onPress={() => setFilter(label)}
                  style={[
                    styles.filter,
                    {
                      backgroundColor: on ? colors.brand : colors.surface,
                      borderColor: on ? colors.brand : colors.track,
                    },
                  ]}>
                  {on ? <Gloss /> : null}
                  <Text variant="label" color={on ? 'onBrand' : 'textPrimary'} chrome>
                    {label}
                  </Text>
                </PressableScale>
              );
            })}
          </ScrollView>
        </View>
      }
      ListEmptyComponent={
        isError ? (
          <LoadError what="your transactions" onRetry={refetch} />
        ) : !data ? (
          <View style={styles.loading}>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} height={76} round={radius.panel} />
            ))}
          </View>
        ) : data.length === 0 ? (
          <Message
            icon="receipt-outline"
            title="No transactions yet"
            body="When you send or receive money, it will show here."
          />
        ) : (
          <Message
            icon="search"
            title="Nothing found"
            body="Try another word or filter."
            action={{
              label: 'Clear search',
              onPress: () => {
                setSearch('');
                setFilter('All');
              },
            }}
          />
        )
      }
    />
  );
}

const Gap = () => <View style={styles.gap} />;

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: spacing.screen,
  },
  header: { gap: spacing.md },
  filters: { gap: spacing.sm },
  filter: {
    minHeight: hitTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  day: { marginTop: spacing.xl, marginBottom: spacing.sm },
  gap: { height: spacing.md },
  loading: { gap: spacing.md, marginTop: spacing.xl },
});
