import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Icon, type IconName, Text } from '@/components/ui';
import { MenuRow } from '@/components/menu';
import { useTheme } from '@/hooks/use-theme';
import { type Dispute, type DisputeStatus } from '@/services/types';
import { type ColorName, radius, spacing } from '@/theme';

const LOOK: Record<
  DisputeStatus,
  { icon: IconName; color: ColorName; tint: ColorName; label: string }
> = {
  received: { icon: 'mail', color: 'info', tint: 'infoTint', label: 'Received' },
  checking: { icon: 'time', color: 'warning', tint: 'warningTint', label: 'Checking' },
  resolved: { icon: 'checkmark-circle', color: 'success', tint: 'successTint', label: 'Finished' },
};

export function DisputePill({ status }: { status: DisputeStatus }) {
  const { colors } = useTheme();
  const look = LOOK[status];
  return (
    <View style={[styles.pill, { backgroundColor: colors[look.tint] }]}>
      <Icon name={look.icon} size={14} color={look.color} />
      <Text variant="caption" color={look.color} chrome>
        {look.label}
      </Text>
    </View>
  );
}

export function DisputeRow({ item }: { item: Dispute }) {
  return (
    <MenuRow
      icon="flag-outline"
      title={item.title}
      detail={item.reference}
      label={`${item.title}, ${item.reference}, ${LOOK[item.status].label}`}
      side={<DisputePill status={item.status} />}
      onPress={() => router.push(`/support/dispute/${item.id}`)}
    />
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
