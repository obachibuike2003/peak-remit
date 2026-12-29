import { StyleSheet, View } from 'react-native';

import { Icon, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { hitTarget, radius, spacing } from '@/theme';

/** Says what to type in the demo, with an optional button that types it. */
export function DemoNote({
  text,
  action,
}: {
  text: string;
  action?: { label: string; onPress: () => void };
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.note, { backgroundColor: colors.brandTint }]}>
      <Icon name="information-circle-outline" size={20} color="brandInk" />
      <Text variant="label" style={styles.text}>
        {text}
      </Text>
      {action ? (
        <PressableScale
          accessibilityLabel={action.label}
          onPress={action.onPress}
          style={styles.action}>
          <Text variant="label" color="brandTintInk" style={styles.link}>
            {action.label}
          </Text>
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: hitTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
  },
  text: { flex: 1 },
  action: { minHeight: hitTarget, justifyContent: 'center', paddingHorizontal: spacing.xs },
  link: { textDecorationLine: 'underline' },
});
