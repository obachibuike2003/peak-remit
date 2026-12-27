import { StyleSheet, View } from 'react-native';

import { CardShine } from '@/components/card-shine';
import { Logo } from '@/components/logo';
import { Icon, type IconName, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { type BankCard } from '@/services/types';
import { elevation, radius, spacing } from '@/theme';

const KIND = { virtual: 'Virtual card', physical: 'Physical card' };

const STATE: Record<BankCard['status'], { icon: IconName; label: string } | null> = {
  active: null,
  frozen: { icon: 'snow', label: 'Frozen' },
  coming: { icon: 'cube', label: 'On the way' },
};

/** The card itself. Only its last 4 digits are shown, unless `number` is given. */
export function BankCardView({
  card,
  number,
  onPress,
}: {
  card: BankCard;
  number?: string;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const state = STATE[card.status];
  const digits = number ?? `\u2022\u2022\u2022\u2022  ${card.last4}`;
  const label = [card.name, KIND[card.kind], `ending in ${card.last4}`, state?.label]
    .filter(Boolean)
    .join(', ');
  const face = (
    <>
      <CardShine />
      <View style={styles.row}>
        <Logo size={34} color="onBrand" />
        <Text variant="bodyStrong" color="onBrand" chrome numberOfLines={1} style={styles.name}>
          {card.name}
        </Text>
        {state ? (
          <View style={[styles.state, { backgroundColor: colors.control }]}>
            <Icon name={state.icon} size={14} color="controlInk" />
            <Text variant="caption" color="controlInk" chrome>
              {state.label}
            </Text>
          </View>
        ) : null}
      </View>
      <Text
        variant="title"
        color="onBrand"
        numeric
        chrome
        numberOfLines={1}
        adjustsFontSizeToFit
        style={number ? styles.long : styles.digits}>
        {digits}
      </Text>
      <View style={styles.row}>
        <Text variant="caption" color="onBrand" chrome style={styles.name}>
          {KIND[card.kind]}
        </Text>
        <Text variant="caption" color="onBrand" numeric chrome>
          Expires {card.expires}
        </Text>
      </View>
    </>
  );
  const box = [styles.card, elevation.high, { backgroundColor: colors.brand }];
  return onPress ? (
    <PressableScale accessibilityLabel={label} onPress={onPress} style={box}>
      {face}
    </PressableScale>
  ) : (
    <View accessible accessibilityLabel={label} style={box}>
      {face}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 196,
    justifyContent: 'space-between',
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius.card,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  name: { flex: 1 },
  digits: { letterSpacing: 1.5 },
  long: { fontSize: 21, letterSpacing: 0.5 },
  state: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
});
