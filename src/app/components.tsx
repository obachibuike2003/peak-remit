import { type ReactNode, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DetailHeader } from '@/components/detail-header';
import { GoalCardSkeleton } from '@/components/goal-card';
import {
  Button,
  Input,
  LoadError,
  Message,
  OfflineBanner,
  PinPad,
  Sheet,
  StatusPill,
  Text,
} from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { spacing } from '@/theme';
import { formatNaira, parseNaira } from '@/utils/money';

const MINIMUM = 100_00;

/** Stage 1 review page. Remove it before release. */
export default function ComponentsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [amount, setAmount] = useState('50');
  const [pin, setPin] = useState('');
  const [sheet, setSheet] = useState(false);

  const kobo = parseNaira(amount);
  const amountError =
    kobo === null
      ? 'Enter an amount, for example 2,500'
      : kobo < MINIMUM
        ? `Enter at least ${formatNaira(MINIMUM, { trimZeros: true })}`
        : undefined;

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xxxl },
      ]}>
      <DetailHeader title="Components" />

      <Section title="Buttons">
        <Button label="Continue" onPress={() => setSheet(true)} />
        <Button label="Cancel" variant="secondary" onPress={() => setSheet(true)} />
        <Button label="Sending" loading onPress={() => undefined} />
        <Button label="Not available" disabled onPress={() => undefined} />
      </Section>

      <Section title="Inputs">
        <Input
          label="Account number"
          placeholder="10 digits"
          keyboardType="number-pad"
          maxLength={10}
          hint="Ask the person for their 10-digit number"
        />
        <Input
          label="Amount"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          prefix={<Text>{'\u20A6'}</Text>}
          error={amountError}
        />
      </Section>

      <Section title="Payment results">
        <View style={styles.wrap}>
          <StatusPill status="successful" />
          <StatusPill status="pending" />
          <StatusPill status="failed" />
          <StatusPill status="reversed" />
        </View>
      </Section>

      <Section title="PIN pad">
        <PinPad
          value={pin}
          onChange={setPin}
          error={pin.length === 4 ? 'Wrong PIN. Delete and try again.' : undefined}
        />
      </Section>

      <Section title="No internet, loading, empty and error">
        <OfflineBanner />
        <GoalCardSkeleton />
        <Message
          icon="receipt-outline"
          title="No transactions yet"
          body="When you send or receive money, it will show here."
        />
        <LoadError what="your cards" onRetry={() => setSheet(true)} />
      </Section>

      <Sheet open={sheet} onClose={() => setSheet(false)} title="Pop-up sheet">
        <Text color="textSecondary">Used for short choices and for confirming actions.</Text>
        <Button label="Close" onPress={() => setSheet(false)} />
      </Sheet>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="heading" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: spacing.screen,
    gap: spacing.xxxl,
  },
  section: { gap: spacing.lg },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
