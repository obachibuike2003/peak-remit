import { StyleSheet, View } from 'react-native';

import { Card, Icon, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { type AjoCircle } from '@/services/types';
import { radius, spacing } from '@/theme';

/** Everyone in the order they take the money. */
export function Members({ circle: { members, round, open } }: { circle: AjoCircle }) {
  const { colors } = useTheme();
  const full = members.every((m) => m.name);
  return (
    <>
      <Text variant="heading" accessibilityRole="header">
        Who takes when
      </Text>
      <Card style={styles.card}>
        {members.map((member, i) => {
          const turn = i + 1;
          const now = full && turn === round;
          const state = !full ? '' : turn < round ? 'Taken' : now ? 'Now' : 'Waiting';
          const checked = open && member.name;
          return (
            <View
              key={turn}
              accessible
              accessibilityLabel={`${turn}. ${member.name ?? 'Open place'}. ${checked ? 'ID checked. ' : ''}${state}`}
              style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
              <View
                style={[styles.turn, { backgroundColor: now ? colors.brand : colors.brandTint }]}>
                <Text variant="label" color={now ? 'onBrand' : 'brandTintInk'} numeric chrome>
                  {turn}
                </Text>
              </View>
              <Text
                variant={member.you ? 'bodyStrong' : 'body'}
                color={member.name ? 'textPrimary' : 'textSecondary'}
                style={styles.name}>
                {member.name ?? 'Open place'}
              </Text>
              {checked ? <Icon name="shield-checkmark" size={18} color="success" /> : null}
              {state ? (
                <Text variant="caption" color="textSecondary">
                  {state}
                </Text>
              ) : null}
            </View>
          );
        })}
      </Card>
      {open ? (
        <View style={styles.key}>
          <Icon name="shield-checkmark" size={16} color="success" />
          <Text variant="caption" color="textSecondary" style={styles.name}>
            This person has passed the ID check.
          </Text>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  turn: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { flex: 1 },
  key: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
