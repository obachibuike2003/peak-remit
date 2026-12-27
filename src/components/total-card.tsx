import { StyleSheet, View } from 'react-native';

import { CardShine } from '@/components/card-shine';
import { Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { usePreferences } from '@/store/preferences';
import { elevation, radius, spacing } from '@/theme';
import { formatNaira, type Kobo } from '@/utils/money';

/** Shiny red card with one big amount. Hides with the balance on Home. */
export function TotalCard({ label, amount, note }: { label: string; amount: Kobo; note?: string }) {
  const { colors } = useTheme();
  const hidden = usePreferences((s) => s.balanceHidden);
  return (
    <View style={[styles.card, elevation.high, { backgroundColor: colors.brand }]}>
      <CardShine />
      <Text color="onBrand" chrome>
        {label}
      </Text>
      <Text variant="hero" color="onBrand" numeric chrome numberOfLines={1} adjustsFontSizeToFit>
        {hidden ? '\u20A6 \u2022\u2022\u2022\u2022\u2022\u2022' : formatNaira(amount)}
      </Text>
      {note ? (
        <Text variant="label" color="onBrand" center chrome>
          {note}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
});
