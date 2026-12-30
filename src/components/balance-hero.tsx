import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { CardShine } from '@/components/card-shine';
import { Icon, type IconName, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { type Account } from '@/services/types';
import { usePreferences } from '@/store/preferences';
import { elevation, radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

const ACTIONS: { label: string; icon: IconName }[] = [
  { label: 'Fund', icon: 'add' },
  { label: 'Withdraw', icon: 'arrow-down' },
  { label: 'Send', icon: 'arrow-up' },
];

const HIDDEN = '\u20A6 \u2022\u2022\u2022\u2022\u2022\u2022';

export function BalanceHero({
  account,
  onAction,
}: {
  account: Account;
  onAction: (label: string) => void;
}) {
  const { colors } = useTheme();
  const { balanceHidden, toggleBalance } = usePreferences();
  const [naira, kobo] = formatNaira(account.balance).split('.');
  // Browsers cannot shrink text to fit, so millions get a smaller size on small phones.
  const { width } = useWindowDimensions();
  const size = width < 360 && naira.length > 8 ? 'title' : 'hero';

  return (
    <View style={[styles.card, elevation.high, { backgroundColor: colors.brand }]}>
      <CardShine />
      <PressableScale
        accessibilityLabel={balanceHidden ? 'Show balance' : 'Hide balance'}
        onPress={toggleBalance}
        style={styles.balance}>
        <View style={styles.row}>
          <Text variant="body" color="onBrand" chrome>
            {account.kind === 'business' ? 'Business balance' : 'Available balance'}
          </Text>
          <Icon
            name={balanceHidden ? 'eye-off-outline' : 'eye-outline'}
            size={22}
            color="onBrand"
          />
        </View>
        <Text variant={size} color="onBrand" numeric chrome numberOfLines={1} adjustsFontSizeToFit>
          {balanceHidden ? HIDDEN : `${naira}.`}
          {balanceHidden ? null : (
            <Text variant={size} color="onBrandSoft" numeric chrome>
              {kobo}
            </Text>
          )}
        </Text>
      </PressableScale>

      <View style={styles.actions}>
        {ACTIONS.map((action) => (
          <PressableScale
            key={action.label}
            accessibilityLabel={action.label}
            onPress={() => onAction(action.label)}
            style={styles.action}>
            <View style={[styles.circle, elevation.low, { backgroundColor: colors.control }]}>
              <Icon name={action.icon} size={22} color="controlInk" />
            </View>
            <Text variant="label" color="onBrand" maxFontSizeMultiplier={1.2} numberOfLines={1}>
              {action.label}
            </Text>
          </PressableScale>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  balance: { alignItems: 'center', gap: spacing.xs, maxWidth: '100%' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  actions: { flexDirection: 'row', width: '100%', maxWidth: 340 },
  action: { flex: 1, alignItems: 'center', gap: spacing.xs },
  circle: {
    width: 46,
    height: 46,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
