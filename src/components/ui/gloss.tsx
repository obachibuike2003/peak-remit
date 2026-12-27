import { type ReactNode, useId } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';
import { elevation, radius } from '@/theme';

/** Glossy red fill for buttons and anything switched on. Put it first inside the shape. */
export function Gloss({ round = radius.pill }: { round?: number }) {
  const { colors } = useTheme();
  const id = useId();
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.clip, { borderRadius: round }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={`${id}-red`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.brandGlow} />
            <Stop offset="0.42" stopColor={colors.brand} />
            <Stop offset="1" stopColor={colors.brandDeep} />
          </LinearGradient>
          <RadialGradient id={`${id}-light`} cx="0.1" cy="0" r="0.36">
            <Stop offset="0" stopColor={colors.onBrand} stopOpacity={0.4} />
            <Stop offset="1" stopColor={colors.onBrand} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id}-red)`} />
        <Rect width="100%" height="100%" fill={`url(#${id}-light)`} />
      </Svg>
    </View>
  );
}

/** Round glass bubble, lit from the top left, for icons and keypad keys. */
export function Bubble({
  size,
  style,
  children,
}: {
  size: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  const { colors } = useTheme();
  const id = useId();
  return (
    <View
      style={[
        styles.bubble,
        elevation.low,
        { width: size, height: size, backgroundColor: colors.brandTint },
        style,
      ]}>
      <Svg width={size} height={size} pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={id} cx="0.3" cy="0.24" r="0.8">
            <Stop offset="0" stopColor={colors.bubbleLight} />
            <Stop offset="0.45" stopColor={colors.brandTint} />
            <Stop offset="1" stopColor={colors.bubbleEdge} />
          </RadialGradient>
        </Defs>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={size / 2 - 0.5}
          fill={`url(#${id})`}
          stroke={colors.bubbleEdge}
          strokeWidth={1}
        />
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  bubble: { borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
