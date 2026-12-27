import { StyleSheet, View } from 'react-native';

import { FieldError } from '@/components/picker-field';
import { Card, Icon, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { spacing } from '@/theme';

export interface Choice {
  id: string;
  title: string;
  detail: string;
  /** Usually the price. */
  side: string;
}

/** A card of rows where one can be on. */
export function ChoiceList({
  choices,
  value,
  onChange,
  error,
}: {
  choices: Choice[];
  value: string;
  onChange: (id: string) => void;
  error?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <Card style={[styles.card, error !== undefined && { borderColor: colors.danger }]}>
        {choices.map(({ id, title, detail, side }, i) => {
          const on = id === value;
          return (
            <PressableScale
              key={id}
              accessibilityRole="radio"
              accessibilityLabel={`${title}, ${detail}, ${side}`}
              accessibilityState={{ checked: on }}
              onPress={() => onChange(id)}
              style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
              <Icon
                name={on ? 'radio-button-on' : 'radio-button-off'}
                size={22}
                color={on ? 'brandInk' : 'borderStrong'}
              />
              <View style={styles.words}>
                <Text variant="label">{title}</Text>
                <Text variant="caption" color="textSecondary">
                  {detail}
                </Text>
              </View>
              <Text variant="label" numeric>
                {side}
              </Text>
            </PressableScale>
          );
        })}
      </Card>
      <FieldError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  card: { paddingHorizontal: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  words: { flex: 1, gap: 2 },
});
