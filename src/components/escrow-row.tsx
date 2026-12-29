import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Art } from '@/components/art';
import { Icon, type IconName, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { type Escrow, type EscrowStatus } from '@/services/types';
import { type ColorName, radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

const LOOK: Record<EscrowStatus, { icon: IconName; label: string; color: ColorName; tint: ColorName }> = {
  paid: { icon: 'lock-closed', label: 'Money held', color: 'info', tint: 'infoTint' },
  sent: { icon: 'bicycle', label: 'On the way', color: 'info', tint: 'infoTint' },
  problem: { icon: 'warning', label: 'Problem', color: 'warning', tint: 'warningTint' },
  released: { icon: 'checkmark-circle', label: 'Vendor paid', color: 'success', tint: 'successTint' },
  refunded: { icon: 'arrow-undo-circle', label: 'Money returned', color: 'info', tint: 'infoTint' },
};

export function EscrowPill({ status }: { status: EscrowStatus }) {
  const { colors } = useTheme();
  const { icon, label, color, tint } = LOOK[status];
  return (
    <View style={[styles.pill, { backgroundColor: colors[tint] }]}>
      <Icon name={icon} size={14} color={color} />
      <Text variant="caption" color={color}>
        {label}
      </Text>
    </View>
  );
}

/** One order in the list. Opens the order. */
export function EscrowRow({ order }: { order: Escrow }) {
  const amount = formatNaira(order.amount, { trimZeros: true });
  return (
    <PressableScale
      accessibilityLabel={`${order.item} from ${order.vendor.name}, ${amount}, ${LOOK[order.status].label}`}
      onPress={() => router.push(`/escrow/${order.id}`)}
      style={styles.row}>
      <Art name="escrow" />
      <View style={styles.words}>
        <Text variant="label" numberOfLines={1}>
          {order.item}
        </Text>
        <Text variant="caption" color="textSecondary" numberOfLines={1}>
          {order.vendor.name}
        </Text>
        <EscrowPill status={order.status} />
      </View>
      <Text variant="label" numeric>
        {amount}
      </Text>
      <Icon name="chevron-forward" size={18} color="brandInk" />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  words: { flex: 1, gap: spacing.xs },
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
