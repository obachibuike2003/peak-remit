import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Icon, type IconName } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { radius } from '@/theme';

export type ScanState = 'ready' | 'scanning' | 'done' | 'failed';

/** A drawing for the pretend face and fingerprint checks. It never opens the camera. */
export function ScanRing({
  icon,
  state,
  size = 200,
}: {
  icon: IconName;
  state: ScanState;
  size?: number;
}) {
  const { colors } = useTheme();
  const turn = useSharedValue(0);

  useEffect(() => {
    if (state !== 'scanning') return;
    turn.set(0);
    turn.set(withRepeat(withTiming(360, { duration: 1100, easing: Easing.linear }), -1));
    return () => cancelAnimation(turn);
  }, [state, turn]);

  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));
  const edge =
    state === 'done' ? colors.success : state === 'failed' ? colors.danger : colors.track;

  return (
    <View style={{ width: size, height: size }}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          styles.ring,
          { borderColor: edge },
          state === 'scanning' && { borderTopColor: colors.brand },
          spin,
        ]}
      />
      <View style={[styles.face, { backgroundColor: colors.brandTint }]}>
        <Icon
          name={state === 'done' ? 'checkmark' : state === 'failed' ? 'alert' : icon}
          size={size * 0.42}
          color={state === 'done' ? 'success' : state === 'failed' ? 'danger' : 'brandInk'}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { borderWidth: 6, borderRadius: radius.pill },
  face: {
    flex: 1,
    margin: 14,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
