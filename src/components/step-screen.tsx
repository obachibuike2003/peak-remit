import { router } from 'expo-router';
import { type ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DemoBadge, IconButton, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useSession } from '@/store/session';
import { hitTarget, radius, spacing } from '@/theme';

/** Frame for one step of a longer job, such as sign up or sending money. The footer stays above the keyboard. */
export function StepScreen({
  title,
  body,
  step,
  steps = 6,
  canGoBack = true,
  center = false,
  footer,
  children,
}: {
  title: string;
  body?: string;
  /** Step number, from 1. Leave out to hide the step marks. */
  step?: number;
  steps?: number;
  canGoBack?: boolean;
  center?: boolean;
  footer?: ReactNode;
  children?: ReactNode;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const signedIn = useSession((s) => s.signedIn);
  const back = () => (router.canGoBack() ? router.back() : router.replace(signedIn ? '/' : '/welcome'));

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.screen, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.side}>
          {canGoBack ? <IconButton icon="chevron-back" label="Back" onPress={back} /> : null}
        </View>
        {step ? (
          <View
            accessible
            accessibilityLabel={`Step ${step} of ${steps}`}
            style={styles.steps}>
            {Array.from({ length: steps }, (_, i) => (
              <View
                key={i}
                style={[
                  styles.step,
                  { backgroundColor: i < step ? colors.brand : colors.track },
                ]}
              />
            ))}
          </View>
        ) : null}
        <View style={[styles.side, styles.end]}>
          <DemoBadge />
        </View>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <View style={styles.words}>
          <Text variant="title" accessibilityRole="header" center={center}>
            {title}
          </Text>
          {body ? (
            <Text color="textSecondary" center={center}>
              {body}
            </Text>
          ) : null}
        </View>
        {children}
      </ScrollView>

      {footer ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}>{footer}</View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: hitTarget,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: spacing.screen,
    marginTop: spacing.sm,
  },
  side: { width: 56, marginLeft: -spacing.md },
  end: { alignItems: 'flex-end', marginLeft: 0 },
  steps: { flexDirection: 'row', gap: 6 },
  step: { width: 22, height: 5, borderRadius: radius.pill },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  words: { gap: spacing.sm },
  footer: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
});
