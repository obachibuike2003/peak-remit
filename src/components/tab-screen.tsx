import { type ReactElement, type ReactNode } from 'react';
import { type RefreshControlProps, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTabBarSpace } from '@/components/floating-tab-bar';
import { Offline } from '@/components/offline';
import { DemoBadge, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { hitTarget, spacing } from '@/theme';

/** Frame for the five tab screens: title row, Demo label, room for the floating nav. */
export function TabScreen({
  title,
  header,
  refreshControl,
  children,
}: {
  title?: string;
  /** Replaces the title row. It must show the Demo label somewhere on the screen. */
  header?: ReactNode;
  refreshControl?: ReactElement<RefreshControlProps>;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const paddingBottom = useTabBarSpace();
  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.md, paddingBottom },
      ]}
      refreshControl={refreshControl}
      showsVerticalScrollIndicator={false}>
      {header ?? (
        <View style={styles.title}>
          <Text variant="title" accessibilityRole="header" numberOfLines={1} style={styles.shrink}>
            {title}
          </Text>
          <DemoBadge />
        </View>
      )}
      <Offline />
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: spacing.screen,
    gap: spacing.md,
  },
  title: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: hitTarget,
    columnGap: spacing.sm,
  },
  shrink: { flexShrink: 1 },
});
