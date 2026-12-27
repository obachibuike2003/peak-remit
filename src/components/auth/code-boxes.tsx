import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { radius, spacing } from '@/theme';

const LENGTH = 6;

/** One real text box under six drawn ones, so SMS autofill and paste still work. */
export function CodeBoxes({
  value,
  onChange,
  error,
  editable = true,
}: {
  value: string;
  onChange: (code: string) => void;
  error?: boolean;
  editable?: boolean;
}) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View>
      <View
        style={styles.row}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        {Array.from({ length: LENGTH }, (_, i) => {
          const current = focused && i === Math.min(value.length, LENGTH - 1);
          return (
            <View
              key={i}
              style={[
                styles.box,
                {
                  backgroundColor: colors.surface,
                  borderColor: error
                    ? colors.danger
                    : current
                      ? colors.brandInk
                      : colors.borderStrong,
                },
                current && styles.current,
              ]}>
              <Text variant="title" numeric chrome>
                {value[i] ?? ''}
              </Text>
            </View>
          );
        })}
      </View>
      <TextInput
        accessibilityLabel="6-digit code"
        value={value}
        onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, LENGTH))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={editable}
        autoFocus
        caretHidden
        inputMode="numeric"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        style={[StyleSheet.absoluteFill, styles.input]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  box: {
    flex: 1,
    maxWidth: 60,
    height: 60,
    borderWidth: 1,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  current: { borderWidth: 2 },
  input: { opacity: 0.011, outlineWidth: 0 },
});
