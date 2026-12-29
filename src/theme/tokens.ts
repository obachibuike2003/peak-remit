/**
 * Peak Remit design tokens: the one place for colours, spacing, type and radius.
 * Screens read colours through `useTheme()` and never hardcode a value.
 *
 * Red is the brand colour, so failed and error states must also carry an icon and words.
 */
import { type TextStyle, type ViewStyle } from 'react-native';

export const lightColors = {
  background: '#FFFFFF',
  surface: '#FFFFFF',
  /** Outer shell of a nested card. The inner panel uses `surface`. */
  surfaceShell: '#FFFFFF',
  surfaceAlt: '#FFE9ED',
  border: '#EFEAEC',
  borderStrong: '#8A8084',
  track: '#FFDCE2',

  textPrimary: '#141414',
  textSecondary: '#5E5456',

  brand: '#E8102E',
  brandPressed: '#C40C25',
  brandTint: '#FFE9ED',
  /** Brand red when used for text and icons on a normal surface. */
  brandInk: '#E8102E',
  /** Brand red for words on `brandTint`, a little deeper so they stay easy to read. */
  brandTintInk: '#C40C25',
  onBrand: '#FFFFFF',
  onBrandMuted: '#FFFFFF',
  /** Large text only, such as the kobo part of the balance. */
  onBrandSoft: 'rgba(255,255,255,0.86)',
  onBrandFill: 'rgba(0,0,0,0.14)',
  onBrandLine: 'rgba(255,255,255,0.3)',
  /** Lighter and deeper reds for the gloss on buttons and red cards. */
  brandGlow: '#FF3B53',
  brandDeep: '#C80C26',
  brandShade: '#960A1D',
  /** Warm light in the corner of red cards. Never behind words. */
  gold: '#FFC83D',
  /** Lit and shaded sides of a glass bubble. */
  bubbleLight: '#FFFFFF',
  bubbleEdge: '#FFCBD3',
  /** White controls that sit on red, and the red icon inside them. */
  control: '#FFFFFF',
  controlInk: '#E8102E',

  /** Near-black banner on Home, the same in both modes apart from its base. */
  promo: '#141414',
  promoDeep: '#070707',
  promoFill: 'rgba(255,255,255,0.16)',
  promoLine: 'rgba(255,255,255,0.16)',
  promoMuted: 'rgba(255,255,255,0.82)',

  success: '#0B7A3B',
  successTint: '#E5F4EB',
  warning: '#8F5500',
  warningTint: '#FBF1DF',
  danger: '#B42318',
  dangerTint: '#FDECEA',
  info: '#0A5CAD',
  infoTint: '#E7F0FB',

  overlay: 'rgba(20,20,20,0.5)',
};

export type ColorTokens = typeof lightColors;
export type ColorName = keyof ColorTokens;

export const darkColors: ColorTokens = {
  background: '#0E0E10',
  surface: '#1D1D20',
  surfaceShell: '#161618',
  surfaceAlt: '#2A2A2E',
  border: '#2C2C30',
  borderStrong: '#7C7F87',
  track: '#323237',

  textPrimary: '#F5F5F6',
  textSecondary: '#A9ACB4',

  brand: '#E8102E',
  brandPressed: '#C40C25',
  brandTint: '#3A1219',
  brandInk: '#FF6B7D',
  brandTintInk: '#FF7D8D',
  onBrand: '#FFFFFF',
  onBrandMuted: '#FFFFFF',
  /** Large text only, such as the kobo part of the balance. */
  onBrandSoft: 'rgba(255,255,255,0.86)',
  onBrandFill: 'rgba(0,0,0,0.14)',
  onBrandLine: 'rgba(255,255,255,0.3)',
  brandGlow: '#FF3B53',
  brandDeep: '#C80C26',
  brandShade: '#960A1D',
  gold: '#FFC83D',
  bubbleLight: '#5A2029',
  bubbleEdge: '#4A161F',
  control: '#FFFFFF',
  controlInk: '#E8102E',

  promo: '#1D1D20',
  promoDeep: '#0E0E10',
  promoFill: 'rgba(255,255,255,0.16)',
  promoLine: 'rgba(255,255,255,0.16)',
  promoMuted: 'rgba(255,255,255,0.82)',

  success: '#4CC98A',
  successTint: '#12291D',
  warning: '#F0B34A',
  warningTint: '#2C2210',
  danger: '#FF8A7E',
  dangerTint: '#331714',
  info: '#74B3F7',
  infoTint: '#12243A',

  overlay: 'rgba(0,0,0,0.65)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
  /** Horizontal padding on every screen. */
  screen: 20,
} as const;

/** panel = inner card, card = outer card and hero, pill = buttons and nav. */
export const radius = { sm: 8, md: 14, panel: 18, card: 26, pill: 999 } as const;

/**
 * Outfit for headings, buttons and big amounts. Plus Jakarta Sans for everything else.
 * Android needs one family name per weight, so never add `fontWeight` next to these.
 */
export const fonts = {
  headBold: 'Outfit_700Bold',
  head: 'Outfit_600SemiBold',
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  strong: 'PlusJakartaSans_600SemiBold',
} as const;

type TypeStyle = Pick<TextStyle, 'fontSize' | 'lineHeight' | 'fontFamily' | 'letterSpacing'>;

export const typography = {
  hero: { fontSize: 40, lineHeight: 50, fontFamily: fonts.headBold, letterSpacing: -0.6 },
  title: { fontSize: 26, lineHeight: 32, fontFamily: fonts.headBold, letterSpacing: -0.3 },
  heading: { fontSize: 20, lineHeight: 26, fontFamily: fonts.headBold, letterSpacing: -0.2 },
  button: { fontSize: 17, lineHeight: 22, fontFamily: fonts.head, letterSpacing: -0.1 },
  body: { fontSize: 15, lineHeight: 23, fontFamily: fonts.regular },
  bodyStrong: { fontSize: 15, lineHeight: 23, fontFamily: fonts.strong },
  label: { fontSize: 14, lineHeight: 20, fontFamily: fonts.strong },
  caption: { fontSize: 13, lineHeight: 18, fontFamily: fonts.medium },
  /** Names under the bottom tabs only. */
  tab: { fontSize: 11, lineHeight: 15, fontFamily: fonts.strong },
} satisfies Record<string, TypeStyle>;

export type TypeVariant = keyof typeof typography;

/** iOS shadow and Android elevation always travel together. */
export const elevation = {
  /** Cards and bubbles. */
  low: {
    shadowColor: '#2A1015',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  /** White things that float, such as the bottom tabs. */
  float: {
    shadowColor: '#2A1015',
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  /** Red glow under red buttons and cards. */
  high: {
    shadowColor: '#E8102E',
    shadowOpacity: 0.34,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
} satisfies Record<string, ViewStyle>;

export const motion = {
  pressScale: 0.97,
  spring: { damping: 20, stiffness: 320, mass: 0.6 },
} as const;

/** Smallest allowed tap target. Android asks for 48. */
export const hitTarget = 48;

export const tabBarHeight = 64;
