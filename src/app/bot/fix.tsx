import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { BankPicker } from '@/components/bank-picker';
import { DemoNote } from '@/components/demo-note';
import { FormError } from '@/components/form-error';
import { Lines } from '@/components/lines';
import { NameCheck } from '@/components/name-check';
import { Offline } from '@/components/offline';
import { StepScreen } from '@/components/step-screen';
import { Button, Card, Input, LoadError, Message, Skeleton } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { useAccountName, useBotOrders } from '@/services/queries';
import { formatUsdt } from '@/services/trader';
import { type BotOrder } from '@/services/types';
import { useBotDraft } from '@/store/bot';
import { spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

/** Corrects the bank details of an order that could not be paid. */
export default function FixScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isError, refetch } = useBotOrders();
  const order = data?.find((o) => o.id === id);
  if (order?.status === 'failed') {
    return <FixForm order={order} />;
  }
  return (
    <StepScreen step={1} steps={2} title="Fix and pay">
      {isError ? (
        <LoadError what="this order" onRetry={refetch} />
      ) : !data ? (
        <Skeleton height={320} />
      ) : (
        <Message
          icon="checkmark-outline"
          title="Nothing to fix"
          body="This order has already been handled."
          action={{ label: 'Back to Bot', onPress: () => router.replace('/bot') }}
        />
      )}
    </StepScreen>
  );
}

function FixForm({ order }: { order: BotOrder }) {
  const online = useOnline();
  const setFix = useBotDraft((s) => s.setFix);
  const [account, setAccount] = useState(order.person.account);
  const [bank, setBank] = useState<string | null>(order.person.bank);
  const [missing, setMissing] = useState<string>();
  const name = useAccountName(bank, account);

  const next = () => {
    if (account.length !== 10) return setMissing('Enter the 10-digit account number');
    if (!bank || !name.data) return;
    setFix({ id: order.id, person: { name: name.data, bank, account } });
    router.push('/bot/pay');
  };

  return (
    <StepScreen
      step={1}
      steps={2}
      title="Fix and pay"
      body="Check the seller's bank details, then pay."
      footer={
        <Button
          label="Continue"
          onPress={next}
          loading={name.isFetching && online}
          disabled={name.isError || !online}
        />
      }>
      <Offline />
      <FormError message={order.reason} />
      <Card style={styles.card}>
        <Lines
          items={[
            { label: 'You pay', value: formatNaira(order.amount), strong: true },
            { label: 'You get', value: `${formatUsdt(order.usdt)} USDT` },
            { label: 'Name on Bybit', value: order.person.name },
          ]}
        />
      </Card>
      <Input
        label="Account number"
        placeholder="10 digits"
        value={account}
        onChangeText={(text) => {
          setMissing(undefined);
          setAccount(text.replace(/\D/g, '').slice(0, 10));
        }}
        error={missing}
        keyboardType="number-pad"
        autoComplete="off"
        maxLength={12}
      />
      <BankPicker value={bank} onChange={setBank} />
      <NameCheck check={name} />
      {name.data && name.data !== order.person.name ? (
        <FormError message="This name is different from the name on Bybit. Ask the seller before you pay." />
      ) : null}
      {name.data ? null : (
        <DemoNote
          text="Demo: use an account that works."
          action={{
            label: 'Fill it in',
            onPress: () => {
              setMissing(undefined);
              setAccount('0147258369');
              setBank('GTBank');
            },
          }}
        />
      )}
    </StepScreen>
  );
}

const styles = StyleSheet.create({ card: { paddingHorizontal: spacing.lg } });
