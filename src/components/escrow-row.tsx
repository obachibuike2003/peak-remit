import { type Href, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Art } from '@/components/art';
import { Icon, type IconName, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { type Escrow, type EscrowStatus, type Sale } from '@/services/types';
import { type ColorName, radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

const LOOK: Record<EscrowStatus, { icon: IconName; label: string; color: ColorName; tint: ColorName }> = {
  paid: { icon: 'lock-closed', label: 'Money held', color: 'info', tint: 'infoTint' },
  sent: { icon: 'bicycle', label: 'On the way', color: 'info', tint: 'infoTint' },
  problem: { icon: 'warning', label: 'Problem', color: 'warning', tint: 'warningTint' },
  released: { icon: 'checkmark-circle', label: 'Vendor paid', color: 'success', tint: 'successTint' },
  refunded: { icon: 'arrow-undo-circle', label: 'Money returned', color: 'info', tint: 'infoTint' },
};

/** What the vendor sees, where it differs. */
const SELLER: Partial<typeof LOOK> = {
  paid: { icon: 'cube', label: 'Send the goods', color: 'warning', tint: 'warningTint' },
  released: { ...LOOK.released, label: 'You were paid' },
  refunded: { ...LOOK.refunded, label: 'Buyer refunded' },
};

const lookOf = (status: EscrowStatus, seller: boolean) =>
  (seller ? SELLER[status] : undefined) ?? LOOK[status];

export function EscrowPill({ status, seller = false }: { status: EscrowStatus; seller?: boolean }) {
  const { colors } = useTheme();
  const { icon, label, color, tint } = lookOf(status, seller);
  return (
    <View style={[styles.pill, { backgroundColor: colors[tint] }]}>
      <Icon name={icon} size={14} color={color} />
      <Text variant="caption" color={color}>
        {label}
      </Text>
    </View>
  );
}

/** One order in the buyer's list. Opens the order. */
export function EscrowRow({ order }: { order: Escrow }) {
  return <OrderRow order={order} person={order.vendor.name} href={`/escrow/${order.id}`} />;
}

/** One order in the vendor's list. Opens the order. */
export function SaleRow({ sale }: { sale: Sale }) {
  return <OrderRow order={sale} person={sale.buyer} href={`/sales/${sale.id}`} seller />;
}

function OrderRow({
  order,
  person,
  href,
  seller = false,
}: {
  order: Pick<Escrow, 'item' | 'amount' | 'status'>;
  /** The other side: the vendor for a buyer, the buyer for a vendor. */
  person: string;
  href: Href;
  seller?: boolean;
}) {
  const amount = formatNaira(order.amount, { trimZeros: true });
  return (
    <PressableScale
      accessibilityLabel={`${order.item}, ${person}, ${amount}, ${lookOf(order.status, seller).label}`}
      onPress={() => router.push(href)}
      style={styles.row}>
      <Art name="escrow" />
      <View style={styles.words}>
        <Text variant="label" numberOfLines={2}>
          {order.item}
        </Text>
        <Text variant="caption" color="textSecondary" numberOfLines={2}>
          {person}
        </Text>
        <EscrowPill status={order.status} seller={seller} />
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
