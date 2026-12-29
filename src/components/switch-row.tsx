import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { elevation, hitTarget, motion, radius, spacing } from '@/theme';

const TRAVEL = 22;

/** A setting with an on and off switch. The whole row can be tapped. */
export function SwitchRow({
  title,
  body,
  value,
  disabled = false,
  onChange,
}: {
  title: string;
  body: string;
  value: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
}) {
  const { colors } = useTheme();
  const x = useSharedValue(value ? TRAVEL : 0);
  useEffect(() => {
    x.set(withSpring(value ? TRAVEL : 0, motion.spring));
  }, [value, x]);
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return (
    <PressableScale
      accessibilityRole="switch"
      accessibilityLabel={title}
      accessibilityHint={body}
      aria-checked={value}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={() => onChange(!value)}
      style={[styles.row, disabled && styles.off]}>
      <View style={styles.words}>
        <Text variant="label">{title}</Text>
        <Text variant="caption" color="textSecondary">
          {body}
        </Text>
      </View>
      <View
        style={[styles.track, { backgroundColor: value ? colors.brand : colors.borderStrong }]}>
        <Animated.View
          style={[styles.thumb, elevation.low, { backgroundColor: colors.onBrand }, thumb]}
        />
      </View>
    </PressableScale>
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
  off: { opacity: 0.45 },
  words: { flex: 1, gap: 2 },
  track: { width: 52, height: 30, padding: 3, borderRadius: radius.pill },
  thumb: { width: 24, height: 24, borderRadius: radius.pill },
});
