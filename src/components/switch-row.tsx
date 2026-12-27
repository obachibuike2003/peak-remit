import { StyleSheet, Switch, View } from 'react-native';

import { Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { hitTarget, spacing } from '@/theme';

/** A setting with an on and off switch. */
export function SwitchRow({
  title,
  body,
  value,
  disabled,
  onChange,
}: {
  title: string;
  body: string;
  value: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.words}>
        <Text variant="label">{title}</Text>
        <Text variant="caption" color="textSecondary">
          {body}
        </Text>
      </View>
      <Switch
        accessibilityLabel={title}
        accessibilityHint={body}
        value={value}
        disabled={disabled}
        onValueChange={onChange}
        trackColor={{ false: colors.borderStrong, true: colors.brand }}
        thumbColor={colors.onBrand}
        // Web only: without this the thumb turns green when on.
        {...({ activeThumbColor: colors.onBrand } as object)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    minHeight: hitTarget,
    paddingVertical: spacing.md,
  },
  words: { flex: 1, gap: 2 },
});
