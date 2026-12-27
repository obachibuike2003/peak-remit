import { type ReactNode, type Ref, useState } from 'react';
import { Platform, StyleSheet, TextInput, type TextInputProps, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { radius, spacing, typography } from '@/theme';

import { Icon } from './icon';
import { Text } from './text';

export interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  hint?: string;
  prefix?: ReactNode;
  ref?: Ref<React.ComponentRef<typeof TextInput>>;
}

export function Input({ label, error, hint, prefix, onFocus, onBlur, ref, ...rest }: InputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? colors.danger : focused ? colors.brandInk : colors.borderStrong;

  return (
    <View style={styles.wrap}>
      <Text variant="label">{label}</Text>
      <View style={[styles.field, { backgroundColor: colors.surface, borderColor }]}>
        {prefix}
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          accessibilityHint={error ?? hint}
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.brandInk}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, { color: colors.textPrimary }]}
          {...rest}
        />
      </View>
      {error ? (
        <View style={styles.message} accessibilityLiveRegion="polite">
          <Icon name="alert-circle" size={16} color="danger" />
          <Text variant="caption" color="danger" style={styles.flex}>
            {error}
          </Text>
        </View>
      ) : hint ? (
        <Text variant="caption" color="textSecondary">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

/** Web only: the field border already shows focus. */
const noOutline = Platform.select({ web: { outlineStyle: 'none' } as object, default: {} });

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  field: {
    minHeight: 56,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 54,
    fontFamily: typography.bodyStrong.fontFamily,
    fontSize: 16,
    ...noOutline,
  },
  message: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  flex: { flex: 1 },
});
