import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { IconButton, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { type Line } from '@/services/types';
import { radius, spacing } from '@/theme';
import { haptics } from '@/utils/haptics';

/** Tokens and codes to copy, such as an electricity token. */
export function Codes({ codes }: { codes: Line[] }) {
  const { colors } = useTheme();
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return codes.map(({ label, value }) => (
    <View key={label} style={[styles.box, { backgroundColor: colors.brandTint }]}>
      <View style={styles.words}>
        <Text variant="caption" color="textSecondary">
          {copied === label ? 'Copied' : label}
        </Text>
        <Text variant="heading" numeric selectable>
          {value}
        </Text>
      </View>
      <IconButton
        icon={copied === label ? 'checkmark' : 'copy-outline'}
        label={`Copy ${label}`}
        onPress={async () => {
          if (await Clipboard.setStringAsync(value)) {
            haptics.success();
            setCopied(label);
          }
        }}
      />
    </View>
  ));
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    paddingLeft: spacing.lg,
    borderRadius: radius.panel,
  },
  words: { flex: 1, gap: 2 },
});
