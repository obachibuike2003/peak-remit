import { router } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { AccountDetails } from '@/components/account-details';
import { BalanceHero } from '@/components/balance-hero';
import { FinanceView } from '@/components/finance-view';
import { HomeHeader, type HomeView } from '@/components/home-header';
import { PromoBanner } from '@/components/promo-banner';
import { SectionHeading } from '@/components/section-heading';
import { findService } from '@/components/service-catalog';
import { ServiceGrid } from '@/components/service-grid';
import { TabScreen } from '@/components/tab-screen';
import { TransactionRow } from '@/components/transaction-row';
import {
  Card,
  DemoBadge,
  LoadError,
  Message,
  Sheet,
  Skeleton,
} from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useWithdraw } from '@/hooks/use-withdraw';
import { useAccount, useNotices, useTransactions } from '@/services/queries';
import { usePreferences } from '@/store/preferences';
import { radius, spacing } from '@/theme';
import { cashFlow } from '@/utils/cash-flow';
import { monthStart } from '@/utils/date';

export default function HomeScreen() {
  const { colors } = useTheme();
  const account = useAccount();
  const history = useTransactions();
  const withdraw = useWithdraw();
  const homeServices = usePreferences((s) => s.homeServices);
  const services = homeServices.flatMap((id) => findService(id) ?? []);
  const [view, setView] = useState<HomeView>('Wallet');
  const notices = useNotices();
  const [funding, setFunding] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    await Promise.all([account.refetch(), history.refetch(), notices.refetch()]);
    setRefreshing(false);
  };

  const act = (label: string) => {
    if (label === 'Fund') setFunding(true);
    else if (label === 'Withdraw') withdraw();
    else router.push('/send');
  };
  const flow =
    history.data && cashFlow(history.data.filter((item) => item.at >= monthStart()));

  return (
    <>
      <TabScreen
        header={
          <HomeHeader
            view={view}
            onView={setView}
            onProfile={() => router.navigate('/profile')}
            onBell={() => router.push('/notifications')}
            unread={notices.data?.some((n) => !n.read) ?? false}
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.brandInk}
            colors={[colors.brand]}
          />
        }>
        {account.data ? (
          <BalanceHero account={account.data} onAction={act} />
        ) : account.isError ? (
          <LoadError what="your balance" onRetry={account.refetch} />
        ) : (
          <Skeleton height={232} round={radius.card} />
        )}

        {view === 'Wallet' ? (
          <>
            <PromoBanner />
            <SectionHeading
              title="Services"
              action="Customise"
              actionLabel="Choose the icons on Home"
              onPress={() => router.push('/customize')}
            />
            <ServiceGrid services={services} onMore={() => router.push('/services')} />

            <SectionHeading
              title="Transactions"
              action="More"
              actionLabel="See all transactions"
              onPress={() => router.push('/transactions')}
            />
            {history.isError ? (
              <LoadError what="your transactions" onRetry={history.refetch} />
            ) : !history.data ? (
              <Skeleton height={220} round={radius.card} />
            ) : history.data.length === 0 ? (
              <Message
                icon="receipt-outline"
                title="No transactions yet"
                body="When you send or receive money, it will show here."
              />
            ) : (
              <Card style={styles.history}>
                {history.data.slice(0, 3).map((item, index) => (
                  <View
                    key={item.id}
                    style={index > 0 && { borderTopWidth: 1, borderTopColor: colors.border }}>
                    <TransactionRow item={item} flat />
                  </View>
                ))}
              </Card>
            )}
          </>
        ) : flow ? (
          <FinanceView flow={flow} />
        ) : history.isError ? (
          <LoadError what="your spending" onRetry={history.refetch} />
        ) : (
          <Skeleton height={220} round={radius.card} />
        )}
        <View style={styles.demo}>
          <DemoBadge />
        </View>
      </TabScreen>

      <Sheet open={funding} onClose={() => setFunding(false)} title="Fund your account">
        {account.data ? <AccountDetails account={account.data} /> : null}
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  demo: { alignItems: 'center' },
  history: { paddingHorizontal: spacing.lg },
});
