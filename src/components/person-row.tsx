import { StyleSheet, View } from 'react-native';

import { Bubble, Icon, PressableScale, Text } from '@/components/ui';
import { type Party } from '@/services/types';
import { spacing } from '@/theme';

/** A person and their account. Tappable when `onPress` is given. */
export function PersonRow({ person, onPress }: { person: Party; onPress?: () => void }) {
  const body = (
    <>
      <Bubble size={44}>
        <Icon name="person-outline" size={20} color="brandInk" />
      </Bubble>
      <View style={styles.words}>
        <Text variant="label" numberOfLines={1}>
          {person.name}
        </Text>
        <Text variant="caption" color="textSecondary" numeric numberOfLines={1}>
          {person.bank}, {person.account}
        </Text>
      </View>
    </>
  );
  if (!onPress) return <View style={styles.row}>{body}</View>;
  return (
    <PressableScale
      accessibilityLabel={`Send to ${person.name}, ${person.bank}`}
      onPress={onPress}
      style={styles.row}>
      {body}
      <Icon name="chevron-forward" size={18} color="brandInk" />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  words: { flex: 1, gap: 2 },
});
