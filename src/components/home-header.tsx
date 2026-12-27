import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Bubble, Gloss, Icon, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { hitTarget, radius } from '@/theme';

export const HOME_VIEWS = ['Finance', 'Wallet'] as const;
export type HomeView = (typeof HOME_VIEWS)[number];

/** Profile picture, Finance / Wallet switch and notifications bell. */
export function HomeHeader({
  view,
  onView,
  onProfile,
  onBell,
  unread,
}: {
  view: HomeView;
  onView: (view: HomeView) => void;
  onProfile: () => void;
  onBell: () => void;
  /** Shows a dot on the bell. */
  unread: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <PressableScale accessibilityLabel="Your profile" onPress={onProfile}>
        <Bubble size={hitTarget}>
          <Image source={require('@/assets/avatar/avatar.png')} accessible={false} style={styles.photo} />
        </Bubble>
      </PressableScale>

      <View
        accessibilityRole="tablist"
        style={[styles.switch, { backgroundColor: colors.brandTint }]}>
        {HOME_VIEWS.map((name) => {
          const on = name === view;
          return (
            <PressableScale
              key={name}
              accessibilityRole="tab"
              accessibilityLabel={name}
              accessibilityState={{ selected: on }}
              onPress={() => onView(name)}
              style={styles.option}>
              {on ? <Gloss /> : null}
              <Text variant="label" color={on ? 'onBrand' : 'textPrimary'} chrome>
                {name}
              </Text>
            </PressableScale>
          );
        })}
      </View>

      <PressableScale accessibilityLabel={unread ? 'Notifications, you have new ones' : 'Notifications'} onPress={onBell}>
        <Bubble size={hitTarget}>
          <Icon name="notifications-outline" size={24} color="brandInk" />
          {unread ? (
            <View
              style={[
                styles.dot,
                { backgroundColor: colors.brand, borderColor: colors.background },
              ]}
            />
          ) : null}
        </Bubble>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  photo: { width: 40, height: 40, borderRadius: radius.pill },
  dot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 13,
    height: 13,
    borderRadius: radius.pill,
    borderWidth: 2,
  },
  switch: { flexDirection: 'row', padding: 4, borderRadius: radius.pill },
  option: {
    minHeight: hitTarget,
    minWidth: 84,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
});
