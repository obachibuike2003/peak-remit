import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { radius } from '@/theme';

export function ProgressBar({ percent, label }: { percent: number; label: string }) {
  const { colors } = useTheme();
  const value = Math.max(0, Math.min(100, percent));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      style={[styles.bar, { backgroundColor: colors.track }]}>
      <View style={[styles.bar, { width: `${value}%`, backgroundColor: colors.brandInk }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 5, borderRadius: radius.pill, overflow: 'hidden' },
});
