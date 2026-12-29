import { useEffect } from 'react';
import { type DimensionValue, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';
import { type PaymentStatus } from '@/services/types';
import { radius, spacing } from '@/theme';

import { Button } from './button';
import { Bubble } from './gloss';
import { Icon, type IconName, statusLook } from './icon';
import { Text } from './text';

export function Skeleton({
  width = '100%',
  height = 16,
  round = radius.sm,
}: {
  width?: DimensionValue;
  height?: number;
  round?: number;
}) {
  const { colors } = useTheme();
  const opacity = useSharedValue(1);
  useEffect(() => {
    opacity.set(withRepeat(withTiming(0.45, { duration: 800 }), -1, true));
  }, [opacity]);
  const animated = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  return (
    <Animated.View
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, borderRadius: round, backgroundColor: colors.track }, animated]}
    />
  );
}

/** Used for empty, error and "not built yet" messages. */
export function Message({
  icon,
  title,
  body,
  tone = 'neutral',
  action,
}: {
  icon: IconName;
  title: string;
  body: string;
  tone?: 'neutral' | 'error';
  action?: { label: string; onPress: () => void };
}) {
  const error = tone === 'error';
  return (
    <View style={styles.message} accessibilityLiveRegion={error ? 'polite' : 'none'}>
      <Bubble size={68}>
        <Icon name={icon} size={30} color={error ? 'danger' : 'brandInk'} />
      </Bubble>
      <Text variant="heading" center>
        {title}
      </Text>
      <Text color="textSecondary" center style={styles.messageBody}>
        {body}
      </Text>
      {action ? <Button variant="secondary" label={action.label} onPress={action.onPress} /> : null}
    </View>
  );
}

export function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <Message
      tone="error"
      icon="alert-circle-outline"
      title={`We could not load ${what}`}
      body="Your money is safe. Check your connection and try again."
      action={{ label: 'Try again', onPress: onRetry }}
    />
  );
}

export function OfflineBanner() {
  const { colors } = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.banner, { backgroundColor: colors.warningTint }]}>
      <Icon name="cloud-offline-outline" size={20} color="warning" />
      <Text variant="label" color="warning" style={styles.flex}>
        No internet. You are seeing saved information.
      </Text>
    </View>
  );
}

export function StatusPill({ status }: { status: PaymentStatus }) {
  const { colors } = useTheme();
  const look = statusLook[status];
  return (
    <View style={[styles.pill, { backgroundColor: colors[look.tint] }]}>
      <Icon name={look.icon} size={14} color={look.color} />
      <Text variant="caption" color={look.color}>
        {look.label}
      </Text>
    </View>
  );
}

export function DemoBadge() {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel="Demo app. No real money or details."
      style={[styles.pill, styles.demo, { backgroundColor: colors.brandTint }]}>
      <Text variant="caption" color="brandTintInk">
        Demo
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  message: { alignItems: 'center', gap: spacing.md, padding: spacing.xxl },
  messageBody: { maxWidth: 300 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  flex: { flex: 1 },
  /** Lines up with whatever row it sits in. */
  demo: { alignSelf: 'auto' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
});
