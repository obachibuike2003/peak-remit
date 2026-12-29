import { type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { FormError } from '@/components/form-error';
import { Icon, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/services/errors';
import { radius, spacing } from '@/theme';

/** Shows who owns an account, meter or TV card. `idle` shows before there is a number. */
export function NameCheck({
  check,
  idle,
}: {
  check: { isFetching: boolean; isError: boolean; error: unknown; data?: string };
  idle?: ReactNode;
}) {
  const { colors } = useTheme();
  if (check.isFetching) {
    return (
      <View style={styles.checking} accessibilityLiveRegion="polite">
        <ActivityIndicator aria-hidden color={colors.brandInk} />
        <Text color="textSecondary">Checking the name...</Text>
      </View>
    );
  }
  if (check.isError) return <FormError message={errorMessage(check.error)} />;
  if (!check.data) return idle;
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.found, { backgroundColor: colors.successTint }]}>
      <Icon name="checkmark-circle" size={22} color="success" />
      <View style={styles.grow}>
        <Text variant="bodyStrong">{check.data}</Text>
        <Text variant="caption" color="textSecondary">
          Is this the right person?
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  checking: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56 },
  found: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  grow: { flex: 1 },
});
