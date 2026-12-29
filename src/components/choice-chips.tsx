import { StyleSheet, View } from 'react-native';

import { Gloss, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { hitTarget, radius, spacing } from '@/theme';

/** A wrapping row of pills where one can be on. */
export function ChoiceChips<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
}) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {options.map((option) => {
        const on = option.value === value;
        return (
          <PressableScale
            key={option.value}
            accessibilityLabel={option.label}
            accessibilityRole="radio"
            aria-checked={on}
            onPress={() => onChange(option.value)}
            style={[
              styles.chip,
              {
                backgroundColor: on ? colors.brand : colors.surface,
                borderColor: on ? colors.brand : colors.track,
              },
            ]}>
            {on ? <Gloss /> : null}
            <Text variant="label" color={on ? 'onBrand' : 'textPrimary'} chrome>
              {option.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: hitTarget,
    minWidth: hitTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
});
