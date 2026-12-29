import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';
import { type PaymentStatus } from '@/services/types';
import { type ColorName } from '@/theme';

/** Ionicons has no robot, so Bot is drawn here in the same line style. */
type BotIcon = 'bot' | 'bot-outline';

export type IconName = keyof typeof Ionicons.glyphMap | BotIcon;

export function Icon({
  name,
  size = 22,
  color = 'textPrimary',
}: {
  name: IconName;
  size?: number;
  color?: ColorName;
}) {
  const { colors } = useTheme();
  if (name === 'bot' || name === 'bot-outline') {
    return <BotGlyph size={size} color={colors[color]} filled={name === 'bot'} />;
  }
  return <Ionicons name={name} size={size} color={colors[color]} />;
}

/** Keeps the drawing above a bubble or gloss, which browsers would paint over it. */
const FRONT = { position: 'relative', zIndex: 1 } as const;

function BotGlyph({ size, color, filled }: { size: number; color: string; filled: boolean }) {
  const line = { stroke: color, strokeWidth: 2, strokeLinecap: 'round', fill: 'none' } as const;
  // Eyes and mouth are holes when the head is filled, so any background works.
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={FRONT}>
      <Path d="M12 7 V4 M2.5 12.5 V15.5 M21.5 12.5 V15.5" {...line} />
      <Circle cx={12} cy={3} r={1.6} fill={color} />
      {filled ? (
        <Path
          fillRule="evenodd"
          fill={color}
          d="M8 7 H16 A3 3 0 0 1 19 10 V18 A3 3 0 0 1 16 21 H8 A3 3 0 0 1 5 18 V10 A3 3 0 0 1 8 7 Z M9.2 11 a1.4 1.4 0 1 0 0.01 0 Z M14.8 11 a1.4 1.4 0 1 0 0.01 0 Z M9.5 16 H14.5 V17.5 H9.5 Z"
        />
      ) : (
        <>
          <Path
            d="M8 7 H16 A3 3 0 0 1 19 10 V18 A3 3 0 0 1 16 21 H8 A3 3 0 0 1 5 18 V10 A3 3 0 0 1 8 7 Z M9.8 17 H14.2"
            {...line}
          />
          <Circle cx={9.3} cy={12.5} r={1.3} fill={color} />
          <Circle cx={14.7} cy={12.5} r={1.3} fill={color} />
        </>
      )}
    </Svg>
  );
}

/** Each status has its own icon and word, so colour is never the only signal. */
export const statusLook: Record<
  PaymentStatus,
  { icon: IconName; color: ColorName; tint: ColorName; label: string }
> = {
  successful: { icon: 'checkmark-circle', color: 'success', tint: 'successTint', label: 'Successful' },
  pending: { icon: 'time', color: 'warning', tint: 'warningTint', label: 'Pending' },
  failed: { icon: 'alert-circle', color: 'danger', tint: 'dangerTint', label: 'Failed' },
  reversed: { icon: 'arrow-undo-circle', color: 'info', tint: 'infoTint', label: 'Reversed' },
};
