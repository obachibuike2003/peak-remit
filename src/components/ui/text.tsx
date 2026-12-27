import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { type ColorName, type TypeVariant, typography } from '@/theme';

export interface TextProps extends RNTextProps {
  variant?: TypeVariant;
  color?: ColorName;
  /** Equal-width digits, for money and account numbers. */
  numeric?: boolean;
  center?: boolean;
  /** Limits font scaling where space is fixed, such as buttons and the hero. */
  chrome?: boolean;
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
  return (
    <RNText
      maxFontSizeMultiplier={chrome ? 1.3 : undefined}
      style={[
        typography[variant],
        { color: colors[color], includeFontPadding: false },
        numeric && { fontVariant: ['tabular-nums'] },
        center && { textAlign: 'center' },
        style,
      ]}
      {...rest}
    />
  );
}
