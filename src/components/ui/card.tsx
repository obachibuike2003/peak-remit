import { type ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { elevation, radius, spacing } from '@/theme';

interface Props {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Outer card. Put a <Panel> inside it for the nested look. */
export function Card({ children, style }: Props) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.card,
        elevation.low,
        { backgroundColor: colors.surfaceShell, borderColor: colors.border },
        style,
      ]}>
      {children}
    </View>
  );
}

export function Panel({ children, style }: Props) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.panel,
        { backgroundColor: colors.surface, borderColor: colors.border },
        style,
      ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, borderWidth: 1, padding: 6 },
  panel: { borderRadius: radius.panel, borderWidth: 1, padding: spacing.lg },
});
