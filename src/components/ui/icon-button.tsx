import { StyleSheet } from 'react-native';

import { type ColorName, hitTarget, radius } from '@/theme';

import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

export function IconButton({
  icon,
  label,
  onPress,
  color = 'brandInk',
}: {
  icon: IconName;
  /** Read out by screen readers. */
  label: string;
  onPress: () => void;
  color?: ColorName;
}) {
  return (
    <PressableScale accessibilityLabel={label} onPress={onPress} style={styles.button}>
      <Icon name={icon} size={24} color={color} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: hitTarget,
    height: hitTarget,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
