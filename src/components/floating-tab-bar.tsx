import { type Tabs } from 'expo-router';
import { type ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useSession } from '@/store/session';
import { elevation, radius, spacing, tabBarHeight } from '@/theme';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const TABS: Record<string, { label: string; icon: IconName; active: IconName }> = {
  index: { label: 'Home', icon: 'home-outline', active: 'home' },
  payments: { label: 'Payments', icon: 'swap-horizontal-outline', active: 'swap-horizontal' },
  cards: { label: 'Cards', icon: 'card-outline', active: 'card' },
  ajo: { label: 'Ajo', icon: 'people-outline', active: 'people' },
  bot: { label: 'Bot', icon: 'bot-outline', active: 'bot' },
  profile: { label: 'Profile', icon: 'person-circle-outline', active: 'person-circle' },
};

export function FloatingTabBar({ state, emitter, navigateToTab }: TabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const business = useSession((s) => s.accountKind === 'business');

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: insets.bottom + spacing.md }]}>
      <View
        accessibilityRole="tablist"
        style={[
          styles.bar,
          elevation.float,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          // Business has the bot in this place.
          if (!tab || (business && route.name === 'ajo')) return null;
          const focused = state.index === index;
          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };
          return (
            <PressableScale
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              aria-selected={focused}
              onPress={onPress}
              style={styles.tab}>
              <View style={styles.icon}>
                <Icon
                  name={focused ? tab.active : tab.icon}
                  size={24}
                  color={focused ? 'brandInk' : 'textSecondary'}
                />
              </View>
              <Text variant="tab" color={focused ? 'brandInk' : 'textSecondary'} maxFontSizeMultiplier={1.15} numberOfLines={1}>
                {tab.label}
              </Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

/** Bottom padding a tab screen needs so its last item clears the floating bar. */
export function useTabBarSpace() {
  return useSafeAreaInsets().bottom + tabBarHeight + spacing.xxxl;
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: spacing.md },
  bar: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: 480,
    height: tabBarHeight,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.card,
    borderWidth: 1,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  icon: { height: 26, justifyContent: 'center' },
});
