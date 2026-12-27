import { useId, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Line, Path, Pattern, Rect } from 'react-native-svg';

import { Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { type MonthAmount } from '@/services/types';
import { spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

const HEIGHT = 156;
const BAR = 32;

/** Rounded, striped monthly bars on a zero baseline. */
export function BarChart({
  data,
  label = 'Saved each month',
  format = (amount) => formatNaira(amount, { trimZeros: true }),
}: {
  data: MonthAmount[];
  /** For screen readers. */
  label?: string;
  /** How an amount is read out. Naira unless given. */
  format?: (amount: number) => string;
}) {
  const { colors } = useTheme();
  const id = useId();
  const [width, setWidth] = useState(0);
  const max = Math.max(...data.map((d) => d.amount), 1);
  const slot = width / data.length;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${label}. ${data
        .map((d) => `${d.month} ${format(d.amount)}`)
        .join(', ')}`}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={styles.wrap}>
      <Svg width="100%" height={HEIGHT}>
        <Defs>
          <Pattern id={id} width={6} height={6} patternUnits="userSpaceOnUse">
            <Path d="M-1 7 L7 -1" stroke={colors.onBrandFill} strokeWidth={1} />
          </Pattern>
        </Defs>
        {width > 0
          ? [0, 0.25, 0.5, 0.75, 1].map((step) => (
              <Line
                key={step}
                x1={0}
                x2={width}
                y1={0.5 + step * (HEIGHT - 1)}
                y2={0.5 + step * (HEIGHT - 1)}
                stroke={colors.border}
                strokeDasharray="4 4"
              />
            ))
          : null}
        {width > 0
          ? data.flatMap((d, i) => {
              const height = Math.max((d.amount / max) * HEIGHT, 4);
              const shape = {
                x: slot * i + (slot - BAR) / 2,
                y: HEIGHT - height,
                width: BAR,
                height,
                rx: Math.min(BAR, height) / 2,
              };
              return [
                <Rect key={d.month} {...shape} fill={colors.brand} />,
                <Rect key={`${d.month}-stripes`} {...shape} fill={`url(#${id})`} />,
              ];
            })
          : null}
      </Svg>
      <View style={styles.labels}>
        {data.map((d) => (
          <Text key={d.month} variant="caption" color="textSecondary" center chrome style={styles.label}>
            {d.month}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  labels: { flexDirection: 'row' },
  label: { flex: 1 },
});
