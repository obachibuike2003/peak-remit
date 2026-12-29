import { type Href, router } from 'expo-router';
import { type ComponentRef, useCallback, useEffect, useId, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import Svg, { Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Logo } from '@/components/logo';
import { Gloss, Icon, type IconName, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useWhileFocused } from '@/hooks/use-while-focused';
import { CARD_PRICE } from '@/services/cards';
import { REWARD } from '@/services/rewards-rules';
import { topLevel } from '@/services/tiers';
import { type AccountKind } from '@/services/types';
import { elevation, hitTarget, radius, spacing } from '@/theme';
import { formatNaira, type Kobo } from '@/utils/money';

const naira = (amount: Kobo) => formatNaira(amount, { trimZeros: true });

interface Promo {
  tag: string;
  title: string;
  body: string;
  button: string;
  icon: IconName;
  to: Href;
  /** Shows on this account only. */
  only?: AccountKind;
}

/** Every promise here comes from the same numbers the app itself uses. */
const ALL: Promo[] = [
  {
    tag: 'HIGHER LIMITS',
    title: `Send up to ${naira(topLevel('personal').dayLimit)} a day`,
    body: 'Move to Level 3 with proof of address.',
    button: 'See levels',
    icon: 'rocket-outline',
    to: '/account/tier',
    only: 'personal',
  },
  {
    tag: 'HIGHER LIMITS',
    title: `Send up to ${naira(topLevel('business').dayLimit)} a day`,
    body: 'Add your business details to reach Level 5.',
    button: 'Add details',
    icon: 'rocket-outline',
    to: '/account/business',
    only: 'business',
  },
  {
    tag: 'REWARDS',
    title: `Get ${naira(REWARD)} for each friend`,
    body: 'They join with your code and make a first payment.',
    button: 'Invite friends',
    icon: 'gift-outline',
    to: '/invite',
  },
  {
    tag: 'CARDS',
    title: 'Your virtual card, right away',
    body: `Pay online for a one-time ${naira(CARD_PRICE.virtual)}.`,
    button: 'Get a card',
    icon: 'card-outline',
    to: '/card/new',
  },
  {
    tag: 'AJO',
    title: 'Save in turns with ajo',
    body: 'Everyone pays in, and one person takes it all each round.',
    button: 'Open Ajo',
    icon: 'people-outline',
    to: '/ajo',
    only: 'personal',
  },
  {
    tag: 'BOT',
    title: 'Let the bot pay your sellers',
    body: 'Connect Bybit and turn it on.',
    button: 'Open bot',
    icon: 'bot-outline',
    to: '/bot',
    only: 'business',
  },
];

const STAY = 5000;
const TILE = 64;

/**
 * Dark banner that slides through what the app offers. It stops moving by itself once the
 * person touches it, and never does with reduced motion or a screen reader on.
 */
export function PromoBanner({ kind }: { kind: AccountKind }) {
  const promos = ALL.filter((promo) => !promo.only || promo.only === kind);
  const count = promos.length;
  const { colors } = useTheme();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(true);
  const reduced = useReducedMotion();

  useEffect(() => {
    // Browsers cannot tell, and the web version always answers yes.
    if (Platform.OS === 'web') return;
    AccessibilityInfo.isScreenReaderEnabled()
      .then((on) => on && setAuto(false))
      .catch(() => undefined);
  }, []);

  useWhileFocused(
    useCallback(() => {
      if (!auto || reduced || width === 0) return;
      const timer = setTimeout(
        () =>
          scroller.current?.scrollTo({ x: ((index + 1) % count) * width, animated: true }),
        STAY,
      );
      return () => clearTimeout(timer);
    }, [auto, count, reduced, index, width]),
  );

  return (
    <View>
      <View
        style={[styles.card, elevation.low, { backgroundColor: colors.promo }]}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <Backdrop />
        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={64}
          onScrollBeginDrag={() => setAuto(false)}
          onScroll={(e) => {
            if (width > 0) setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
          }}
          style={styles.scroller}>
          {promos.map((promo) => (
            <View key={promo.tag} style={[styles.slide, { width }]}>
              <View style={styles.words}>
                <View style={styles.brand}>
                  <Logo size={22} color="brandGlow" />
                  <Text variant="label" color="onBrand" chrome numberOfLines={1}>
                    Peak Remit
                  </Text>
                  <View style={[styles.tag, { backgroundColor: colors.promoFill }]}>
                    <Text variant="tab" color="onBrand" chrome numberOfLines={1}>
                      {promo.tag}
                    </Text>
                  </View>
                </View>
                <Text variant="button" color="onBrand">
                  {promo.title}
                </Text>
                <Text variant="caption" color="promoMuted">
                  {promo.body}
                </Text>
                <PressableScale
                  accessibilityLabel={promo.button}
                  onPress={() => {
                    setAuto(false);
                    router.push(promo.to);
                  }}
                  style={styles.target}>
                  <View style={[styles.button, { backgroundColor: colors.control }]}>
                    <Text variant="label" color="controlInk" chrome>
                      {promo.button}
                    </Text>
                    <Icon name="chevron-forward" size={16} color="controlInk" />
                  </View>
                </PressableScale>
              </View>
              <View style={[styles.tile, elevation.high, { backgroundColor: colors.brand }]}>
                <Gloss round={radius.panel} />
                {/* The wrapper keeps the drawn robot icon above the gloss on the web. */}
                <View style={styles.front}>
                  <Icon name={promo.icon} size={32} color="onBrand" />
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
      <View accessibilityRole="tablist" style={styles.dots}>
        {promos.map((promo, i) => (
          <PressableScale
            key={promo.tag}
            accessibilityLabel={`Offer ${i + 1} of ${promos.length}`}
            accessibilityRole="tab"
            aria-selected={i === index}
            onPress={() => {
              setAuto(false);
              scroller.current?.scrollTo({ x: i * width, animated: !reduced });
            }}
            style={styles.dotTarget}>
            <View
              style={[
                styles.dot,
                { backgroundColor: i === index ? colors.brand : colors.borderStrong },
                i === index && styles.dotOn,
              ]}
            />
          </PressableScale>
        ))}
      </View>
    </View>
  );
}

const CUBE = 30;
/** Column and row of each cube, and how strongly it shows. */
const CUBES = [
  [0, 0, 0.35],
  [1, 0, 0.7],
  [2, 0, 1],
  [0, 1, 0.55],
  [1, 1, 0.9],
  [2, 1, 0.7],
  [0, 2, 0.3],
  [1, 2, 0.6],
  [2, 2, 1],
  [0, 3, 0.2],
  [1, 3, 0.5],
  [2, 3, 0.8],
] as const;

/** Red light and a wall of cubes on the right. It stays still while the words slide. */
function Backdrop() {
  const { colors } = useTheme();
  const id = useId();
  const half = CUBE / 2;
  const wide = CUBE * 0.866;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip]}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={`${id}-glow`} cx="1" cy="0.5" r="0.6">
            <Stop offset="0" stopColor={colors.brand} stopOpacity={0.55} />
            <Stop offset="1" stopColor={colors.brand} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id}-glow)`} />
      </Svg>
      <Svg width={156} height="100%" viewBox="0 0 156 190" preserveAspectRatio="xMaxYMid slice" style={styles.cubes}>
        <Defs>
          <LinearGradient id={`${id}-top`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.brandGlow} stopOpacity={0.5} />
            <Stop offset="1" stopColor={colors.brandShade} stopOpacity={0.5} />
          </LinearGradient>
        </Defs>
        {CUBES.map(([column, row, strength]) => {
          const x = 26 + column * wide * 2 + (row % 2 ? wide : 0);
          const y = 4 + row * CUBE * 1.5;
          return (
            <G key={`${column}-${row}`} opacity={strength} stroke={colors.promoLine}>
              <Path
                d={`M${x} ${y} l${wide} ${half} l${-wide} ${half} l${-wide} ${-half} Z`}
                fill={`url(#${id}-top)`}
              />
              <Path
                d={`M${x - wide} ${y + half} l${wide} ${half} v${CUBE} l${-wide} ${-half} Z`}
                fill={colors.promoDeep}
              />
              <Path
                d={`M${x + wide} ${y + half} l${-wide} ${half} v${CUBE} l${wide} ${-half} Z`}
                fill={colors.promo}
              />
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.card },
  clip: { borderRadius: radius.card, overflow: 'hidden' },
  cubes: { position: 'absolute', right: 0, top: 0, bottom: 0 },
  scroller: { borderRadius: radius.card },
  slide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    paddingLeft: spacing.xl,
    paddingRight: spacing.xl,
  },
  words: { flex: 1, gap: spacing.xs },
  /** Runs on above the icon tile, which sits lower down. */
  brand: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
    marginRight: -(TILE + spacing.md),
  },
  tag: { flexShrink: 1, borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 3 },
  target: { alignSelf: 'flex-start', minHeight: hitTarget, justifyContent: 'center' },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.lg,
    paddingRight: spacing.md,
  },
  tile: {
    width: TILE,
    height: TILE,
    borderRadius: radius.panel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  front: { zIndex: 1 },
  dots: { flexDirection: 'row', justifyContent: 'center', marginTop: -spacing.md, marginBottom: -spacing.xl },
  dotTarget: { width: hitTarget, height: hitTarget, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 22, height: 5, borderRadius: radius.pill },
  dotOn: { width: 36 },
});
