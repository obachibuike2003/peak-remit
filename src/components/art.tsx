import { type ReactNode, useCallback } from 'react';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Bubble, Icon, type IconName } from '@/components/ui';
import { useWhileFocused } from '@/hooks/use-while-focused';
import { type GoalKind, type ServiceId } from '@/services/types';

const ICONS = {
  airtime: 'phone-portrait-outline',
  data: 'wifi-outline',
  flights: 'airplane-outline',
  ajo: 'people-outline',
  education: 'school-outline',
  stocks: 'trending-up-outline',
  international: 'globe-outline',
  electricity: 'flash-outline',
  tv: 'tv-outline',
  betting: 'football-outline',
  escrow: 'cube-outline',
  'locked-savings': 'lock-closed-outline',
  budget: 'pie-chart-outline',
  cards: 'card-outline',
  invite: 'gift-outline',
  travel: 'umbrella-outline',
  home: 'home-outline',
  more: 'grid-outline',
  savings: 'wallet-outline',
  'spend-save': 'bag-add-outline',
  autopay: 'repeat-outline',
  usdt: 'swap-vertical-outline',
  other: 'star-outline',
  'money-in': 'arrow-down-outline',
  'money-out': 'arrow-up-outline',
} satisfies Record<ServiceId | GoalKind | 'more' | 'money-in' | 'money-out', IconName>;

export type ArtName = keyof typeof ICONS;

/** Red line icon in a glass bubble. The label beside it carries the meaning. */
export function Art({ name, size = 44 }: { name: ArtName; size?: number }) {
  return (
    <Bubble size={size}>
      <Icon name={ICONS[name]} size={Math.round(size * 0.46)} color="brandInk" />
    </Bubble>
  );
}

/**
 * Pops in when its screen opens, then hops now and then, one after another.
 * Runs on the UI thread, stops when the screen is hidden, and stays still when the
 * phone is set to reduce motion.
 */
export function Lively({ index, children }: { index: number; children: ReactNode }) {
  const scale = useSharedValue(0.6);
  const hop = useSharedValue(0);

  useWhileFocused(
    useCallback(() => {
      scale.set(withDelay(index * 45, withSpring(1, { damping: 11, stiffness: 220 })));
      hop.set(
        withDelay(
          1400 + index * 140,
          withRepeat(
            withSequence(
              withTiming(1, { duration: 180 }),
              withSpring(0, { damping: 7, stiffness: 200 }),
              withDelay(4500, withTiming(0, { duration: 1 })),
            ),
            -1,
          ),
        ),
      );
      return () => {
        cancelAnimation(scale);
        cancelAnimation(hop);
        scale.set(1);
        hop.set(0);
      };
    }, [hop, index, scale]),
  );

  const animated = useAnimatedStyle(() => ({
    transform: [
      { translateY: hop.get() * -6 },
      { rotate: `${hop.get() * -7}deg` },
      { scale: scale.get() },
    ],
  }));
  return <Animated.View style={animated}>{children}</Animated.View>;
}
