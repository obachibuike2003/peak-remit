import { useCallback, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';
import { useWhileFocused } from '@/hooks/use-while-focused';
import { radius } from '@/theme';

const BAND = 130;
const START = -BAND * 2;
const END = 760;
/** Thin circles that spread from the lit corner. */
const RINGS = [84, 138, 200];

/**
 * Glossy red background with a band of light that sweeps across every few seconds.
 * The gold light sits in the top corner, so white text in the middle stays easy to read.
 */
export function CardShine({ round = radius.card }: { round?: number }) {
  const { colors } = useTheme();
  // Two cards can be on the page at once, and each needs its own gradients.
  const id = useId();
  const x = useSharedValue(START);

  useWhileFocused(
    useCallback(() => {
      const sweep = withTiming(END, { duration: 1500, easing: Easing.inOut(Easing.quad) });
      const reset = withTiming(START, { duration: 0 });
      x.set(withDelay(700, withRepeat(withSequence(sweep, withDelay(3500, reset)), -1)));
      return () => {
        cancelAnimation(x);
        x.set(START);
      };
    }, [x]),
  );

  const band = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { rotate: '18deg' }],
  }));

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip, { borderRadius: round }]}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={`${id}-base`} x1="0" y1="0" x2="1" y2="0.8">
            <Stop offset="0" stopColor={colors.brandShade} />
            <Stop offset="0.3" stopColor={colors.brand} />
            {/* Deeper on the right, where the rings and gold light make it paler. */}
            <Stop offset="1" stopColor={colors.brandDeep} />
          </LinearGradient>
          <RadialGradient id={`${id}-gold`} cx="1" cy="0" r="0.36">
            <Stop offset="0" stopColor={colors.gold} stopOpacity={0.62} />
            <Stop offset="1" stopColor={colors.gold} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id}-base)`} />
        <Rect width="100%" height="100%" fill={`url(#${id}-gold)`} />
        {RINGS.map((r) => (
          <Circle
            key={r}
            cx="100%"
            cy="0"
            r={r}
            fill={colors.onBrand}
            fillOpacity={0.025}
            stroke={colors.onBrand}
            strokeOpacity={0.2}
          />
        ))}
      </Svg>
      <Animated.View style={[styles.band, band]}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id={`${id}-band`} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={colors.onBrand} stopOpacity={0} />
              <Stop offset="0.5" stopColor={colors.onBrand} stopOpacity={0.3} />
              <Stop offset="1" stopColor={colors.onBrand} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${id}-band)`} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  band: { position: 'absolute', top: -80, bottom: -80, left: 0, width: BAND },
});
