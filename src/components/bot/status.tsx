import { StyleSheet, View } from 'react-native';

import { Icon, type IconName, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { type BotOrderStatus } from '@/services/types';
import { type ColorName, radius, spacing } from '@/theme';

/** Every status has its own icon and words, so colour is never the only signal. */
export const orderLook: Record<
  BotOrderStatus,
  { icon: IconName; color: ColorName; tint: ColorName; label: string }
> = {
  approval: { icon: 'hand-left', color: 'info', tint: 'infoTint', label: 'Needs you' },
  processing: { icon: 'sync', color: 'info', tint: 'infoTint', label: 'Paying' },
  awaiting: { icon: 'time', color: 'warning', tint: 'warningTint', label: 'Awaiting USDT' },
  completed: { icon: 'checkmark-circle', color: 'success', tint: 'successTint', label: 'Completed' },
  failed: { icon: 'alert-circle', color: 'danger', tint: 'dangerTint', label: 'Not paid' },
  cancelled: { icon: 'close-circle', color: 'textSecondary', tint: 'border', label: 'Cancelled' },
};

export function OrderPill({ status }: { status: BotOrderStatus }) {
  const { colors } = useTheme();
  const look = orderLook[status];
  return (
    <View style={[styles.pill, { backgroundColor: colors[look.tint] }]}>
      <Icon name={look.icon} size={14} color={look.color} />
      <Text variant="caption" color={look.color} chrome>
        {look.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
});
