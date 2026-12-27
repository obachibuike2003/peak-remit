import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BankPicker } from '@/components/bank-picker';
import { DemoNote } from '@/components/demo-note';
import { NameCheck } from '@/components/name-check';
import { Offline } from '@/components/offline';
import { PersonRow } from '@/components/person-row';
import { StepScreen } from '@/components/step-screen';
import { Button, Card, Input, LoadError, Skeleton, Text } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { useTheme } from '@/hooks/use-theme';
import { useAccountName, useRecipients } from '@/services/queries';
import { type Party } from '@/services/types';
import { useTransfer } from '@/store/transfer';
import { radius, spacing } from '@/theme';

/** Step 1: who gets the money. */
export default function SendScreen() {
  const { colors } = useTheme();
  const online = useOnline();
  const start = useTransfer((s) => s.start);
  const recipients = useRecipients();
  const [account, setAccount] = useState('');
  const [bank, setBank] = useState<string | null>(null);
  const [missing, setMissing] = useState<string>();
  const name = useAccountName(bank, account);

  const go = (person: Party) => {
    start(person);
    router.push('/send/amount');
  };

  const next = () => {
    if (account.length !== 10) return setMissing('Enter the 10-digit account number');
    if (!bank) return setMissing('Now choose the bank below');
    if (name.data) go({ name: name.data, bank, account });
  };

  return (
    <StepScreen
      step={1}
      steps={4}
      title="Send money"
      body="Who are you sending to?"
      footer={
        <Button
          label="Continue"
          onPress={next}
          loading={name.isFetching && online}
          disabled={name.isError || !online}
        />
      }>
      <Offline />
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
      <BankPicker
        value={bank}
        onChange={(next) => {
          setMissing(undefined);
          setBank(next);
        }}
      />

      <NameCheck
        check={name}
        idle={
          <DemoNote
            text="Demo: the names are made up."
            action={{
              label: 'Fill it in',
              onPress: () => {
                setMissing(undefined);
                setAccount('0147258369');
                setBank('GTBank');
              },
            }}
          />
        }
      />

      <View>
        <Text variant="heading" accessibilityRole="header">
          People you paid
        </Text>
        {recipients.isError ? (
          <LoadError what="your people" onRetry={recipients.refetch} />
        ) : !recipients.data ? (
          <Skeleton height={180} round={radius.card} />
        ) : recipients.data.length === 0 ? (
          <Text color="textSecondary">People you send money to will show here.</Text>
        ) : (
          <Card style={styles.people}>
            {recipients.data.slice(0, 5).map((person, i) => (
              <View
                key={person.bank + person.account}
                style={i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }}>
                <PersonRow person={person} onPress={() => go(person)} />
              </View>
            ))}
          </Card>
        )}
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  people: { marginTop: spacing.md, paddingHorizontal: spacing.lg },
});
