import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Opening } from '@/components/auth/opening';
import { Slides } from '@/components/auth/slides';
import { Logo } from '@/components/logo';
import { Button, DemoBadge, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { usePreferences, usePreferencesReady } from '@/store/preferences';
import { useSession } from '@/store/session';
import { spacing } from '@/theme';

export default function WelcomeScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { opened, setOpened } = useSession();
  const ready = usePreferencesReady();
  const knownDevice = usePreferences((s) => s.knownDevice);

  const skip = opened && ready && knownDevice;

  // Waits a moment: right after log out the navigator is still changing and drops the move.
  useEffect(() => {
    if (!skip) return;
    const timer = setTimeout(() => router.replace('/sign-in'), 50);
    return () => clearTimeout(timer);
  }, [skip]);

  if (!opened || !ready) return <Opening onDone={setOpened} />;
  if (skip) return <View style={[styles.screen, { backgroundColor: colors.background }]} />;

  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.lg,
        },
      ]}>
      <View style={styles.brand}>
        <Logo size={32} />
        <Text variant="heading" style={styles.name}>
          Peak Remit
        </Text>
        <DemoBadge />
      </View>
      <Slides />
      <View style={styles.actions}>
        <Button
          label="Sign up"
          onPress={() => router.push({ pathname: '/phone', params: { purpose: 'signup' } })}
        />
        <Button
          variant="secondary"
          label="Log in"
          onPress={() => router.push({ pathname: '/phone', params: { purpose: 'login' } })}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, width: '100%' },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.screen,
  },
  name: { flex: 1 },
  actions: {
    gap: spacing.md,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: spacing.screen,
  },
});
