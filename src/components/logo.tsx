import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';
import { type ColorName } from '@/theme';

/** The mark from the owner's logo: a peak in front of a ring. Same shape as the app icon. */
export function Logo({ size = 64, color = 'brand' }: { size?: number; color?: ColorName }) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="82 -91 1290 1290">
      <Path
        d="M270 747 A488 488 0 1 1 1182 742 L1144 694 A430 430 0 1 0 311 703 Z"
        fill={colors[color]}
      />
      <Path
        d="M737 350 L995 656 L1030 632 L1360 1018 L965 762 Q1000 805 1008 856 L738 656 L416 904 L530 732 L95 1018 L430 638 L470 676 Z"
        fill={colors[color]}
      />
    </Svg>
  );
}
