import { Platform, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { motion } from '@/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface PressableScaleProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
}

/** Browsers only press buttons with the space bar. This adds switches, chips and tick boxes. */
function spaceKey({ accessibilityRole = 'button', disabled, onPress }: PressableScaleProps): object | null {
  if (Platform.OS !== 'web' || accessibilityRole === 'button') return null;
  return {
    onKeyDown: (e: { key: string; preventDefault: () => void }) => {
      if (e.key !== ' ' || disabled) return;
      e.preventDefault();
      onPress?.(e as never);
    },
  };
}

/** Shared press feedback. Runs on the UI thread and respects reduced motion. */
export function PressableScale({ style, ...rest }: PressableScaleProps) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...rest}
      {...spaceKey(rest)}
      onPressIn={() => scale.set(withSpring(motion.pressScale, motion.spring))}
      onPressOut={() => scale.set(withSpring(1, motion.spring))}
      style={[style, animated]}
    />
  );
}
