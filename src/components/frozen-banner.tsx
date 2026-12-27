import { router, usePathname } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Icon, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useProfile } from '@/services/queries';
import { useSession } from '@/store/session';
import { hitTarget, radius, spacing } from '@/theme';

/** Shown on every money screen while the account is frozen. */
export function FrozenBanner() {
  const { colors } = useTheme();
  const signedIn = useSession((s) => s.signedIn);
  const { data } = useProfile(signedIn);
  const here = usePathname() === '/account/security';
  if (!signedIn || !data?.frozen) return null;
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.banner, { backgroundColor: colors.warningTint }]}>
      <Icon name="snow-outline" size={20} color="warning" />
      <Text variant="label" color="warning" style={styles.words}>
        Your account is frozen. No money can leave.
      </Text>
      {here ? null : (
        <PressableScale
          accessibilityLabel="Unfreeze in Security"
          onPress={() => router.push('/account/security')}
          style={styles.link}>
          <Text variant="label" color="warning" style={styles.underline}>
            Unfreeze
          </Text>
        </PressableScale>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: hitTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
  },
  words: { flex: 1, paddingVertical: spacing.sm },
  link: { minHeight: hitTarget, justifyContent: 'center', paddingLeft: spacing.sm },
  underline: { textDecorationLine: 'underline' },
});
