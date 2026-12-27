import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Icon, statusLook } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { type PaymentStatus } from '@/services/types';
import { radius } from '@/theme';

/** Big icon for a payment result. It pops in once. */
export function ResultRing({ status, size = 128 }: { status: PaymentStatus; size?: number }) {
  const { colors } = useTheme();
  const look = statusLook[status];
  const scale = useSharedValue(0.5);
  useEffect(() => {
    scale.set(withSpring(1, { damping: 9, stiffness: 170 }));
  }, [scale]);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return (
    <Animated.View
      style={[styles.ring, { width: size, height: size, backgroundColor: colors[look.tint] }, pop]}>
      <View>
        <Icon name={look.icon} size={size * 0.6} color={look.color} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  ring: { borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
