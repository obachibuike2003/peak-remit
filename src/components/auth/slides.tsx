import { Image, type ImageSource } from 'expo-image';
import { type ComponentRef, type ReactNode, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Art, type ArtName } from '@/components/art';
import { Gloss, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { elevation, hitTarget, radius, spacing } from '@/theme';

interface Slide {
  title: string;
  body: string;
  photo: ImageSource;
  /** Small cards that float over the photo. */
  chips: { icon: ArtName; title: string; body: string }[];
  /** Small round photo in the top corner. */
  inset?: ImageSource;
}

const SLIDES: Slide[] = [
  {
    title: 'Send money to any bank',
    body: 'Check the name and the fee before your money leaves.',
    photo: require('@/assets/welcome/send.jpg'),
    chips: [{ icon: 'money-in', title: '\u20A615,500 received', body: 'From Bisi Adeyemi' }],
  },
  {
    title: 'Airtime and data in a few taps',
    body: 'For any network, for you or someone you love.',
    photo: require('@/assets/welcome/phone.jpg'),
    chips: [
      { icon: 'airtime', title: '\u20A62,000 airtime', body: 'Sent to Mum' },
      { icon: 'data', title: '10 GB data', body: 'Ready to use' },
    ],
  },
  {
    title: 'Book your next flight',
    body: 'Find local and international flights on your phone.',
    photo: require('@/assets/welcome/travel.jpg'),
    inset: require('@/assets/welcome/plane.jpg'),
    chips: [{ icon: 'flights', title: 'Lagos to Abuja', body: 'Ticket booked' }],
  },
  {
    title: 'WAEC and NECO tokens',
    body: 'Buy a token when it is time to check your result.',
    photo: require('@/assets/welcome/students.jpg'),
    chips: [{ icon: 'education', title: 'WAEC token', body: 'Ready to use' }],
  },
  {
    title: 'Save together with ajo',
    body: 'Set a goal, lock your money, or save in turns with friends.',
    photo: require('@/assets/welcome/friends.jpg'),
    chips: [{ icon: 'ajo', title: 'Family ajo', body: 'Your turn is in 2 weeks' }],
  },
];

const STAY = 4500;
/** Room under the photo for the title and two lines of text. */
const WORDS = 124;

/**
 * Photo slides that move on by themselves. They stop for good once the person touches them,
 * and never move by themselves with reduced motion or a screen reader on.
 */
export function Slides() {
  const { colors } = useTheme();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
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

  useEffect(() => {
    if (!auto || reduced || width === 0) return;
    const timer = setTimeout(
      () => scroller.current?.scrollTo({ x: ((index + 1) % SLIDES.length) * width, animated: true }),
      STAY,
    );
    return () => clearTimeout(timer);
  }, [auto, reduced, index, width]);

  const photoHeight = Math.max(170, Math.min(height - WORDS - spacing.xxxl, 440));
  const photoWidth = Math.min(width - spacing.screen * 2 - spacing.lg, photoHeight * 0.95);

  return (
    <View style={styles.wrap}>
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
        style={styles.scroller}
        onLayout={(e) => setSize(e.nativeEvent.layout)}>
        {SLIDES.map((slide, i) => (
          <View key={slide.title} style={[styles.slide, { width, height }]}>
            {width > 0 ? (
              <Picture
                slide={slide}
                active={i === index}
                size={{ width: photoWidth, height: photoHeight }}
              />
            ) : null}
            <View style={styles.words}>
              <Text variant="title" center accessibilityRole="header">
                {slide.title}
              </Text>
              <Text color="textSecondary" center style={styles.body}>
                {slide.body}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
      <View accessibilityRole="tablist" style={styles.dots}>
        {SLIDES.map((slide, i) => (
          <PressableScale
            key={slide.title}
            accessibilityLabel={`Slide ${i + 1} of ${SLIDES.length}`}
            accessibilityRole="tab"
            aria-selected={i === index}
            onPress={() => {
              setAuto(false);
              scroller.current?.scrollTo({ x: i * width, animated: true });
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

/** Photo on a tilted red card. It zooms slowly and its chips pop in while it is on screen. */
function Picture({
  slide,
  active,
  size,
}: {
  slide: Slide;
  active: boolean;
  size: { width: number; height: number };
}) {
  const { colors } = useTheme();
  // On a short photo the top card would cover the face.
  const chips = size.height < 300 ? slide.chips.slice(0, 1) : slide.chips;
  const zoom = useSharedValue(1);
  const tilt = useSharedValue(0);

  useEffect(() => {
    tilt.set(withSpring(active ? -5 : 0, { damping: 12, stiffness: 90 }));
    zoom.set(
      active
        ? withTiming(1.1, { duration: STAY + 1500, easing: Easing.out(Easing.quad) })
        : withTiming(1, { duration: 400 }),
    );
  }, [active, tilt, zoom]);

  const zoomed = useAnimatedStyle(() => ({ transform: [{ scale: zoom.get() }] }));
  const tilted = useAnimatedStyle(() => ({ transform: [{ rotate: `${tilt.get()}deg` }] }));

  return (
    <View
      style={size}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <Animated.View
        style={[StyleSheet.absoluteFill, styles.back, tilted]}>
        <Gloss round={radius.card} />
      </Animated.View>
      <View style={[StyleSheet.absoluteFill, styles.frame, { backgroundColor: colors.brandTint }]}>
        <Animated.View style={[StyleSheet.absoluteFill, zoomed]}>
          <Image
            alt=""
            source={slide.photo}
            contentFit="cover"
            contentPosition="center"
            transition={200}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>

      {slide.inset ? (
        <Float active={active} order={0} style={styles.insetSpot}>
          <Image
            alt=""
            source={slide.inset}
            contentFit="cover"
            style={[styles.inset, { borderColor: colors.surface }]}
          />
        </Float>
      ) : null}
      {chips.map((chip, i) => (
        <Float
          key={chip.title}
          active={active}
          order={i + 1}
          style={i === 0 ? styles.chipLow : styles.chipHigh}>
          <View style={[styles.chip, elevation.float, { backgroundColor: colors.surface }]}>
            <Art name={chip.icon} size={38} />
            <View>
              <Text variant="label" chrome numberOfLines={1}>
                {chip.title}
              </Text>
              <Text variant="caption" color="textSecondary" chrome numberOfLines={1}>
                {chip.body}
              </Text>
            </View>
          </View>
        </Float>
      ))}
    </View>
  );
}

/** Pops in, then drifts up and down gently while its slide is showing. */
function Float({
  active,
  order,
  style,
  children,
}: {
  active: boolean;
  order: number;
  style: object;
  children: ReactNode;
}) {
  const show = useSharedValue(0);
  const drift = useSharedValue(0);

  useEffect(() => {
    if (!active) {
      show.set(withTiming(0, { duration: 200 }));
      return;
    }
    show.set(withDelay(200 + order * 180, withSpring(1, { damping: 11, stiffness: 170 })));
    drift.set(
      withRepeat(
        withTiming(1, { duration: 1700 + order * 250, easing: Easing.inOut(Easing.quad) }),
        -1,
        true,
      ),
    );
    return () => {
      cancelAnimation(drift);
      drift.set(0);
    };
  }, [active, drift, order, show]);

  const animated = useAnimatedStyle(() => ({
    opacity: Math.min(1, show.get()),
    transform: [{ translateY: drift.get() * -8 }, { scale: 0.7 + show.get() * 0.3 }],
  }));
  return <Animated.View style={[styles.float, style, animated]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  scroller: { flex: 1 },
  slide: { alignItems: 'center', justifyContent: 'center', gap: spacing.xxl },
  words: { alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.screen },
  body: { maxWidth: 300 },
  dots: { flexDirection: 'row', justifyContent: 'center' },
  dotTarget: { width: hitTarget, height: hitTarget, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 22, height: 5, borderRadius: radius.pill },
  dotOn: { width: 36 },
  back: { borderRadius: radius.card },
  frame: { borderRadius: radius.card, overflow: 'hidden' },
  float: { position: 'absolute' },
  insetSpot: { top: spacing.md, right: -spacing.sm },
  inset: { width: 84, height: 84, borderRadius: radius.pill, borderWidth: 4 },
  chipLow: { bottom: spacing.lg, left: -spacing.md },
  chipHigh: { top: spacing.xl, right: -spacing.md },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.sm,
    paddingRight: spacing.lg,
    borderRadius: radius.panel,
  },
});
