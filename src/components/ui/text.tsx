import {
  Platform,
  Text as RNText,
  type TextProps as RNTextProps,
  type TextStyle,
  useWindowDimensions,
} from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { type ColorName, spacing, type TypeVariant, typography } from '@/theme';

export interface TextProps extends RNTextProps {
  variant?: TypeVariant;
  color?: ColorName;
  /** Equal-width digits, for money and account numbers. */
  numeric?: boolean;
  center?: boolean;
  /** Limits font scaling where space is fixed, such as buttons and the hero. */
  chrome?: boolean;
}

/**
 * Phones shrink a long amount to fit its line, but browsers cannot, so big amounts are sized
 * from their length there. Assumes a full-width card inside the screen padding.
 */
function webFit(variant: TypeVariant, words: unknown, width: number): TextStyle | null {
  if (Platform.OS !== 'web' || variant !== 'hero' || typeof words !== 'string') return null;
  const room = width - (spacing.screen + spacing.lg) * 2;
  const fontSize = Math.floor(room / (words.length * 0.6));
  return fontSize < typography.hero.fontSize ? { fontSize } : null;
}

export function Text({
  variant = 'body',
  color = 'textPrimary',
  numeric,
  center,
  chrome,
  style,
  ...rest
}: TextProps) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  return (
    <RNText
      maxFontSizeMultiplier={chrome ? 1.3 : undefined}
      style={[
        typography[variant],
        rest.adjustsFontSizeToFit && webFit(variant, rest.children, width),
        { color: colors[color], includeFontPadding: false },
        numeric && { fontVariant: ['tabular-nums'] },
        center && { textAlign: 'center' },
        style,
      ]}
      {...rest}
    />
  );
}
