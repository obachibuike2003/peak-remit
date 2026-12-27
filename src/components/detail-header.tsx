import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { DemoBadge, IconButton, Text } from '@/components/ui';
import { hitTarget } from '@/theme';

/** Back button, centred title and the Demo label. */
export function DetailHeader({ title }: { title: string }) {
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <View style={styles.row}>
      <View style={styles.side}>
        <IconButton icon="chevron-back" label="Back" onPress={back} />
      </View>
      <Text variant="bodyStrong" accessibilityRole="header" numberOfLines={1} center style={styles.title}>
        {title}
      </Text>
      <View style={[styles.side, styles.end]}>
        <DemoBadge />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: hitTarget },
  side: { width: 64, marginLeft: -12 },
  end: { alignItems: 'flex-end', marginLeft: 0, marginRight: 0, width: 52 },
  title: { flex: 1 },
});
