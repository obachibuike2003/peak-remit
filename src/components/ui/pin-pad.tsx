import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { radius, spacing } from '@/theme';
import { haptics } from '@/utils/haptics';

import { Bubble } from './gloss';
import { Icon } from './icon';
import { PressableScale } from './pressable-scale';
import { Text } from './text';

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', 'delete'],
];

/** The parent keeps the digits in memory only. Never save or send them. */
export function PinPad({
  value,
  onChange,
  length = 4,
  error,
}: {
  value: string;
  onChange: (next: string) => void;
  length?: number;
  error?: string;
}) {
  const { colors } = useTheme();
  const ink = error ? colors.danger : colors.brandInk;

  const press = (key: string) => {
    if (key === 'delete') return onChange(value.slice(0, -1));
    if (value.length >= length) return;
    haptics.tap();
    onChange(value + key);
  };

  return (
    <View style={styles.wrap}>
      <View
        accessible
        accessibilityLabel={`${value.length} of ${length} digits entered`}
        style={styles.dots}>
        {Array.from({ length }, (_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              { borderColor: i < value.length ? ink : colors.borderStrong },
              i < value.length && { backgroundColor: ink },
            ]}
          />
        ))}
      </View>
      {error ? (
        <View style={styles.error} accessibilityLiveRegion="assertive">
          <Icon name="alert-circle" size={18} color="danger" />
          <Text variant="label" color="danger" center style={styles.errorText}>
            {error}
          </Text>
        </View>
      ) : null}
      {ROWS.map((row) => (
        <View key={row.join()} style={styles.row}>
          {row.map((key) =>
            key === '' ? (
              <View key="blank" style={styles.key} />
            ) : (
              <PressableScale
                key={key}
                accessibilityLabel={key === 'delete' ? 'Delete last digit' : key}
                onPress={() => press(key)}
                style={styles.key}>
                {key === 'delete' ? (
                  <Icon name="backspace-outline" size={26} />
                ) : (
                  <Bubble size={72}>
                    <Text variant="title" chrome>
                      {key}
                    </Text>
                  </Bubble>
                )}
              </PressableScale>
            ),
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: spacing.lg },
  dots: { flexDirection: 'row', gap: spacing.lg, paddingVertical: spacing.sm },
  dot: { width: 16, height: 16, borderRadius: radius.pill, borderWidth: 2 },
  errorText: { flexShrink: 1 },
  error: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  row: { flexDirection: 'row', gap: spacing.xxl },
  key: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
