import { StyleSheet, View } from 'react-native';

import { Art } from '@/components/art';
import { DetailScreen } from '@/components/detail-screen';
import { SERVICES } from '@/components/service-catalog';
import { Button, Card, Icon, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { MAX_HOME_SERVICES, usePreferences } from '@/store/preferences';
import { spacing } from '@/theme';

/** Choose which service icons show on Home. Each tap is saved straight away. */
export default function CustomizeScreen() {
  const { colors } = useTheme();
  const { homeServices, toggleHomeService, resetHomeServices } = usePreferences();
  const full = homeServices.length >= MAX_HOME_SERVICES;

  return (
    <DetailScreen title="Customise Home">
      <View style={styles.intro}>
        <Text>Pick the icons you want on your Home page.</Text>
        <Text variant="label" color="brandInk" accessibilityLiveRegion="polite">
          {full
            ? `${MAX_HOME_SERVICES} of ${MAX_HOME_SERVICES} picked. Remove one to add another.`
            : `${homeServices.length} of ${MAX_HOME_SERVICES} picked`}
        </Text>
      </View>

      <Card style={styles.list}>
        {SERVICES.map((service, index) => {
          const picked = homeServices.includes(service.id);
          const blocked = full && !picked;
          return (
            <PressableScale
              key={service.id}
              accessibilityRole="checkbox"
              accessibilityLabel={`${service.label}. ${service.about}`}
              accessibilityState={{ checked: picked, disabled: blocked }}
              disabled={blocked}
              onPress={() => toggleHomeService(service.id)}
              style={[
                styles.row,
                index > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
              ]}>
              <Art name={service.id} />
              <View style={styles.words}>
                <Text variant="label">{service.label}</Text>
                <Text variant="caption" color="textSecondary">
                  {service.about}
                </Text>
              </View>
              <Icon
                name={picked ? 'checkmark-circle' : 'ellipse-outline'}
                size={26}
                color={picked ? 'brandInk' : blocked ? 'border' : 'borderStrong'}
              />
            </PressableScale>
          );
        })}
      </Card>

      <Button variant="secondary" label="Reset to default" onPress={resetHomeServices} />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  intro: { gap: spacing.xs },
  list: { paddingHorizontal: spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  words: { flex: 1, gap: 2 },
});
