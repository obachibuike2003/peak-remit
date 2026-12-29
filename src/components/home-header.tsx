import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Bubble, Gloss, Icon, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { type AccountKind } from '@/services/types';
import { hitTarget, radius } from '@/theme';

const KINDS: { kind: AccountKind; label: string }[] = [
  { kind: 'personal', label: 'Personal' },
  { kind: 'business', label: 'Business' },
];

/** Profile picture, Personal / Business switch and notifications bell. */
export function HomeHeader({
  kind,
  onKind,
  onProfile,
  onBell,
  unread,
}: {
  kind: AccountKind;
  onKind: (kind: AccountKind) => void;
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
          <Image source={require('@/assets/avatar/avatar.png')} alt="" accessible={false} style={styles.photo} />
        </Bubble>
      </PressableScale>

      <View
        accessibilityRole="tablist"
        style={[styles.switch, { backgroundColor: colors.brandTint }]}>
        {KINDS.map((option) => {
          const on = option.kind === kind;
          return (
            <PressableScale
              key={option.kind}
              accessibilityRole="tab"
              accessibilityLabel={option.label}
              aria-selected={on}
              onPress={() => onKind(option.kind)}
              style={styles.option}>
              {on ? <Gloss /> : null}
              <Text variant="label" color={on ? 'onBrand' : 'textPrimary'} maxFontSizeMultiplier={1.15}>
                {option.label}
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
