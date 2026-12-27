import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { CardShine } from '@/components/card-shine';
import { Logo } from '@/components/logo';
import { Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { spacing } from '@/theme';

/** Red opening screen. Carries on from the phone's own splash screen. */
export function Opening({ onDone }: { onDone: () => void }) {
  const { colors } = useTheme();
  const scale = useSharedValue(0.7);
  const words = useSharedValue(0);

  useEffect(() => {
    scale.set(withSpring(1, { damping: 11, stiffness: 160 }));
    words.set(withDelay(250, withTiming(1, { duration: 350 })));
    const timer = setTimeout(onDone, 1300);
    return () => clearTimeout(timer);
  }, [onDone, scale, words]);

  const logo = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const name = useAnimatedStyle(() => ({ opacity: words.get() }));

  return (
    <View style={[styles.screen, { backgroundColor: colors.brand }]}>
      <CardShine round={0} />
      <Animated.View style={logo}>
        <Logo size={112} color="onBrand" />
      </Animated.View>
      <Animated.View style={name}>
        <Text variant="hero" color="onBrand" chrome center>
          {'Peak\nRemit'}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
});
