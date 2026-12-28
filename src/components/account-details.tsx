import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { type Account } from '@/services/types';
import { radius, spacing } from '@/theme';
import { haptics } from '@/utils/haptics';

/** Account number to send money to, with a copy button. */
export function AccountDetails({ account }: { account: Account }) {
  const { colors } = useTheme();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    if (await Clipboard.setStringAsync(account.accountNumber)) {
      haptics.success();
      setCopied(true);
    }
  };

  return (
    <>
      <Text color="textSecondary">Send money to this account from any bank app.</Text>
      <View
        accessible
        accessibilityLabel={`${account.name}, ${account.bankName}, account number ${account.accountNumber.split('').join(' ')}`}
        style={[styles.box, { backgroundColor: colors.brandTint }]}>
        <Text variant="caption" color="textSecondary">
          {account.bankName}
        </Text>
        <Text variant="title" numeric>
          {account.accountNumber}
        </Text>
        <Text variant="label">{account.name}</Text>
      </View>
      <Button
        icon={copied ? 'checkmark' : 'copy-outline'}
        label={copied ? 'Copied' : 'Copy account number'}
        onPress={copy}
      />
      <Text variant="caption" color="textSecondary" center>
        This is a demo account. Do not send real money.
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: spacing.xs, padding: spacing.lg, borderRadius: radius.panel },
});
