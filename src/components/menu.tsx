import { Children, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Bubble, Card, Icon, type IconName, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { hitTarget, spacing } from '@/theme';

/** A card of rows with thin lines between them, and an optional heading above. */
export function Menu({ title, children }: { title?: string; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={styles.group}>
      {title ? (
        <Text variant="heading" accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      <Card style={styles.card}>
        {Children.toArray(children).map((row, i) => (
          <View key={i} style={i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }}>
            {row}
          </View>
        ))}
      </Card>
    </View>
  );
}

/** One row that opens something. `side` is a short value on the right. */
export function MenuRow({
  icon,
  title,
  detail,
  side,
  label,
  onPress,
}: {
  icon: IconName;
  title: string;
  detail?: string;
  side?: ReactNode;
  /** For screen readers, when `side` is not plain text. */
  label?: string;
  onPress: () => void;
}) {
  return (
    <PressableScale
      accessibilityLabel={
        label ?? [title, detail, typeof side === 'string' ? side : null].filter(Boolean).join(', ')
      }
      onPress={onPress}
      style={styles.row}>
      <Bubble size={44}>
        <Icon name={icon} size={21} color="brandInk" />
      </Bubble>
      <View style={styles.words}>
        <Text variant="label">{title}</Text>
        {detail ? (
          <Text variant="caption" color="textSecondary">
            {detail}
          </Text>
        ) : null}
      </View>
      {typeof side === 'string' ? (
        <Text variant="label" color="textSecondary" numeric>
          {side}
        </Text>
      ) : (
        side
      )}
      <Icon name="chevron-forward" size={18} color="brandInk" />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.md },
  card: { paddingHorizontal: spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: hitTarget,
    paddingVertical: spacing.md,
  },
  words: { flex: 1, gap: 2 },
});
