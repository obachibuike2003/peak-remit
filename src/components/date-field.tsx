import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FieldError } from '@/components/picker-field';
import { Gloss, Icon, IconButton, PressableScale, Sheet, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { hitTarget, radius, spacing } from '@/theme';
import { dateLabel, dayStart, MONTHS } from '@/utils/date';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

/** Opens a calendar. `value` is midnight of the chosen day, or 0 for none. */
export function DateField({
  label,
  value,
  onChange,
  firstDay = 0,
  lastDay = 365,
  error,
  hint,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  /** Days from today to the first and last day that can be picked. */
  firstDay?: number;
  lastDay?: number;
  error?: string;
  hint?: string;
}) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const min = dayStart(firstDay);
  const max = dayStart(lastDay);
  const [shown, setShown] = useState(value || min);

  const first = new Date(new Date(shown).getFullYear(), new Date(shown).getMonth(), 1);
  const year = first.getFullYear();
  const month = first.getMonth();
  const count = new Date(year, month + 1, 0).getDate();
  const blanks = (first.getDay() + 6) % 7;
  const move = (by: number) => setShown(new Date(year, month + by, 1).getTime());

  return (
    <View style={styles.wrap}>
      <Text variant="label">{label}</Text>
      <PressableScale
        accessibilityLabel={value ? `${label}, ${dateLabel(value)}. Change` : `${label}. Choose a date`}
        accessibilityHint={error ?? hint}
        onPress={() => {
          setShown(value || min);
          setOpen(true);
        }}
        style={[
          styles.field,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.danger : colors.borderStrong,
          },
        ]}>
        <Text color={value ? 'textPrimary' : 'textSecondary'} style={styles.grow}>
          {value ? dateLabel(value) : 'Choose a date'}
        </Text>
        <Icon name="calendar-outline" size={20} color="brandInk" />
      </PressableScale>
      {error ? (
        <FieldError message={error} />
      ) : hint ? (
        <Text variant="caption" color="textSecondary">
          {hint}
        </Text>
      ) : null}

      <Sheet open={open} onClose={() => setOpen(false)} title={label}>
        <View style={styles.month}>
          {first.getTime() > min ? (
            <IconButton icon="chevron-back" label="Month before" onPress={() => move(-1)} />
          ) : (
            <View style={styles.space} />
          )}
          <Text variant="bodyStrong">
            {MONTHS[month]} {year}
          </Text>
          {new Date(year, month + 1, 1).getTime() <= max ? (
            <IconButton icon="chevron-forward" label="Next month" onPress={() => move(1)} />
          ) : (
            <View style={styles.space} />
          )}
        </View>
        <View style={styles.days}>
          {WEEKDAYS.map((name) => (
            <View key={name} style={styles.day}>
              <Text variant="caption" color="textSecondary" chrome>
                {name}
              </Text>
            </View>
          ))}
          {Array.from({ length: blanks }, (_, i) => (
            <View key={`blank-${i}`} style={styles.day} />
          ))}
          {Array.from({ length: count }, (_, i) => {
            const at = new Date(year, month, i + 1).getTime();
            const off = at < min || at > max;
            const on = at === value;
            return (
              <PressableScale
                key={at}
                accessibilityLabel={dateLabel(at)}
                accessibilityRole="radio"
                aria-checked={on}
                aria-disabled={off}
                disabled={off}
                onPress={() => {
                  onChange(at);
                  setOpen(false);
                }}
                style={styles.day}>
                <View style={styles.circle}>
                  {on ? <Gloss /> : null}
                  <Text
                    variant="label"
                    numeric
                    chrome
                    color={on ? 'onBrand' : off ? 'textSecondary' : 'textPrimary'}
                    style={off && styles.off}>
                    {i + 1}
                  </Text>
                </View>
              </PressableScale>
            );
          })}
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  field: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
  },
  grow: { flex: 1 },
  month: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  space: { width: hitTarget, height: hitTarget },
  days: { flexDirection: 'row', flexWrap: 'wrap', minHeight: 7 * hitTarget, alignContent: 'flex-start' },
  day: {
    width: `${100 / 7}%`,
    height: hitTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  off: { opacity: 0.4 },
});
