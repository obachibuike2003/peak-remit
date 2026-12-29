import { StyleSheet, View } from 'react-native';

import { Art } from '@/components/art';
import { Card, Icon, type IconName, PressableScale, Text } from '@/components/ui';
import { type AjoCircle } from '@/services/types';
import { spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

/** One circle in a list. `status` is the line that matters most right now. */
export function CircleCard({
  circle,
  status,
  onPress,
}: {
  circle: AjoCircle;
  status: string;
  onPress: () => void;
}) {
  const { name, amount, every, members, open } = circle;
  const plan = `${formatNaira(amount, { trimZeros: true })} every ${every}, ${members.length} people`;
  const icon: IconName = open ? 'globe-outline' : 'lock-closed-outline';
  const kind = open ? 'Public' : 'Private';
  return (
    <PressableScale accessibilityLabel={`${name}. ${kind}. ${plan}. ${status}`} onPress={onPress}>
      <Card style={styles.card}>
        <Art name="ajo" />
        <View style={styles.words}>
          <Text variant="bodyStrong" numberOfLines={2}>
            {name}
          </Text>
          <Text variant="caption" color="textSecondary">
            {plan}
          </Text>
          <Text variant="caption">{status}</Text>
          <View style={styles.kind}>
            <Icon name={icon} size={14} color="textSecondary" />
            <Text variant="caption" color="textSecondary">
              {kind}
            </Text>
          </View>
        </View>
        <Icon name="chevron-forward" size={18} color="brandInk" />
      </Card>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  words: { flex: 1, gap: 2 },
  kind: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
