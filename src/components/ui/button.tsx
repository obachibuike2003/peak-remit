import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { elevation, radius, spacing } from '@/theme';

import { Gloss } from './gloss';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';
import { Text } from './text';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  loading = false,
}: ButtonProps) {
  const { colors } = useTheme();
  const primary = variant === 'primary';
  const off = disabled || loading;
  const ink = primary ? 'onBrand' : 'brandInk';

  return (
    <PressableScale
      accessibilityLabel={label}
      aria-disabled={off}
      aria-busy={loading}
      disabled={off}
      onPress={onPress}
      style={[
        styles.button,
        primary
          ? { backgroundColor: colors.brand }
          : { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.brandInk },
        primary && !disabled && elevation.high,
        disabled && styles.disabled,
      ]}>
      {primary ? <Gloss /> : null}
      {loading ? (
        <ActivityIndicator aria-hidden color={colors[ink]} />
      ) : (
        <View style={styles.content}>
          {icon ? <Icon name={icon} size={20} color={ink} /> : null}
          <Text variant="button" color={ink} chrome>
            {label}
          </Text>
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  disabled: { opacity: 0.45 },
});
