import { type ColorTokens, darkColors, lightColors } from './tokens';

export * from './tokens';

export interface Theme {
  dark: boolean;
  colors: ColorTokens;
}

export const themes: { light: Theme; dark: Theme } = {
  light: { dark: false, colors: lightColors },
  dark: { dark: true, colors: darkColors },
};
