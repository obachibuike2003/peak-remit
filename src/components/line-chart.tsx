import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';
import { type Kobo } from '@/utils/money';

const PAD = 6;

/** One red line, with a dot on the last value. */
export function LineChart({
  data,
  label,
  height = 140,
}: {
  data: Kobo[];
  label: string;
  height?: number;
}) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const low = Math.min(...data);
  const range = Math.max(...data) - low || 1;
  const points = data.map((value, i) => ({
    x: PAD + (i / Math.max(data.length - 1, 1)) * (width - PAD * 2),
    y: PAD + (1 - (value - low) / range) * (height - PAD * 2),
  }));
  const line = points.map(({ x, y }, i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
  const last = points[points.length - 1];

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[styles.wrap, { height }]}>
      {width > 0 && last ? (
        <Svg width="100%" height={height}>
          <Path
            d={`${line} L${last.x} ${height} L${PAD} ${height} Z`}
            fill={colors.brandTint}
          />
          <Path
            d={line}
            stroke={colors.brandInk}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            fill="none"
          />
          <Circle cx={last.x} cy={last.y} r={5} fill={colors.brandInk} />
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { width: '100%' } });
