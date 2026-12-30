import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Art, type ArtName, Lively } from '@/components/art';
import { type Service } from '@/components/service-catalog';
import { Card, PressableScale, Text } from '@/components/ui';
import { spacing } from '@/theme';

const TILE = 50;

/** Icons in rows of four. Pass `onMore` to end with a "More" icon. */
export function ServiceGrid({ services, onMore }: { services: Service[]; onMore?: () => void }) {
  return (
      <Card style={styles.grid}>
        {services.map((service, index) => (
          <Tile
            key={service.id}
            index={index}
            art={service.id}
            label={service.label}
            hint={service.about}
            onPress={() => router.push(service.href)}
          />
        ))}
        {onMore ? (
          <Tile
            index={services.length}
            art="more"
            label="More"
            hint="See all services"
            onPress={onMore}
          />
        ) : null}
      </Card>
  );
}

function Tile({
  index,
  art,
  label,
  hint,
  onPress,
}: {
  index: number;
  art: ArtName;
  label: string;
  hint: string;
  onPress: () => void;
}) {
  return (
    <PressableScale
      accessibilityLabel={label}
      accessibilityHint={hint}
      onPress={onPress}
      style={styles.tile}>
      <Lively index={index}>
        <Art name={art} size={TILE} />
      </Lively>
      <Text variant="caption" center maxFontSizeMultiplier={1.15} numberOfLines={2} style={styles.name}>
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md, paddingVertical: spacing.md },
  tile: { width: '25%', alignItems: 'center', gap: spacing.xs },
  // Tight, so "Education" stays on one line on small phones.
  name: { letterSpacing: -0.25 },
});
