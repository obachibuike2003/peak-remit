import { StyleSheet, View } from 'react-native';

import { Icon, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { radius, spacing } from '@/theme';
import { dayLabel, timeLabel } from '@/utils/date';

export interface TimelineStep {
  title: string;
  /** When it happened. Missing means not yet. */
  at?: number;
  /** Shown while it has not happened. */
  next?: string;
  note?: string;
}

/** Steps from top to bottom, with a tick on each one that is done. */
export function Timeline({ steps }: { steps: TimelineStep[] }) {
  const { colors } = useTheme();
  return (
    <View>
      {steps.map(({ title, at, next = '', note }, i) => {
        const last = i === steps.length - 1;
        return (
          <View key={title} style={styles.step}>
            <View style={styles.track}>
              <View
                style={[
                  styles.dot,
                  at
                    ? { backgroundColor: colors.brand, borderColor: colors.brand }
                    : { borderColor: colors.borderStrong },
                ]}>
                {at ? <Icon name="checkmark" size={14} color="onBrand" /> : null}
              </View>
              {last ? null : <View style={[styles.line, { backgroundColor: colors.track }]} />}
            </View>
            <View
              accessible
              accessibilityLabel={`${title}, ${at ? `done, ${dayLabel(at)}` : `not yet. ${next}`}${note ? `. ${note}` : ''}`}
              style={[styles.words, last && styles.end]}>
              <Text variant="label" color={at ? 'textPrimary' : 'textSecondary'}>
                {title}
              </Text>
              <Text variant="caption" color="textSecondary">
                {at ? `${dayLabel(at)}, ${timeLabel(at)}` : next}
              </Text>
              {note ? <Text>{note}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const DOT = 26;
const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: spacing.md },
  track: { alignItems: 'center', width: DOT },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: { flex: 1, width: 2, marginVertical: spacing.xs },
  words: { flex: 1, gap: 2, paddingTop: 2, paddingBottom: spacing.xl },
  end: { paddingBottom: 0 },
});
