import { StyleSheet, View } from 'react-native';

import { Icon, PressableScale, Text } from '@/components/ui';
import { hitTarget, spacing } from '@/theme';

/** Section title with a link on the right. */
export function SectionHeading({
  title,
  action,
  actionLabel,
  onPress,
}: {
  title: string;
  action: string;
  /** Fuller wording for screen readers. */
  actionLabel: string;
  onPress: () => void;
}) {
  return (
    <View style={styles.row}>
      <Text variant="heading" accessibilityRole="header">
        {title}
      </Text>
      <PressableScale accessibilityLabel={actionLabel} onPress={onPress} style={styles.link}>
        <Text variant="label" color="brandInk">
          {action}
        </Text>
        <Icon name="chevron-forward" size={16} color="brandInk" />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  /** The link keeps its full tap height without pushing the sections apart. */
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: -spacing.sm,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: hitTarget,
    paddingLeft: spacing.md,
  },
});
