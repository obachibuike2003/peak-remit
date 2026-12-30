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

/** What the eye sees. The tap areas around it stay at `hitTarget`. */
const SIZE = 36;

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
      <PressableScale accessibilityLabel="Your profile" onPress={onProfile} style={styles.target}>
        <Bubble size={SIZE}>
          <Image source={require('@/assets/avatar/avatar.png')} alt="" accessible={false} style={styles.photo} />
        </Bubble>
      </PressableScale>

      <View
        accessibilityRole="tablist"
        style={styles.switch}>
        <View style={[styles.track, { backgroundColor: colors.brandTint }]} />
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
              <View style={styles.pill}>
                {on ? <Gloss /> : null}
                <Text variant="caption" color={on ? 'onBrand' : 'textPrimary'} maxFontSizeMultiplier={1.15}>
                  {option.label}
                </Text>
              </View>
            </PressableScale>
          );
        })}
      </View>

      <PressableScale accessibilityLabel={unread ? 'Notifications, you have new ones' : 'Notifications'} onPress={onBell} style={[styles.target, styles.end]}>
        <Bubble size={SIZE}>
          <Icon name="notifications-outline" size={20} color="brandInk" />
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
  /** Gives back the height that the tap areas add around the small shapes. */
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: (SIZE - hitTarget) / 2,
  },
  target: { width: hitTarget, height: hitTarget, justifyContent: 'center' },
  end: { alignItems: 'flex-end' },
  photo: { width: 30, height: 30, borderRadius: radius.pill },
  dot: {
    position: 'absolute',
    top: 6,
    right: 7,
    width: 11,
    height: 11,
    borderRadius: radius.pill,
    borderWidth: 2,
  },
  switch: { flexDirection: 'row', paddingHorizontal: 3 },
  track: {
    position: 'absolute',
    top: (hitTarget - SIZE) / 2,
    bottom: (hitTarget - SIZE) / 2,
    left: 0,
    right: 0,
    borderRadius: radius.pill,
  },
  option: { height: hitTarget, justifyContent: 'center' },
  pill: {
    height: SIZE - 6,
    minWidth: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
});
