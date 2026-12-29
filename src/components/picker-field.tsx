import { type ReactNode, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon, type IconName, Input, PressableScale, Sheet, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { hitTarget, radius, spacing } from '@/theme';

export interface PickerOption {
  value: string;
  label: string;
  detail?: string;
  /** Other words that find it in the search. Not shown. */
  keywords?: string;
}

/** Looks like an input and opens a list. Long lists get a search box. */
export function PickerField({
  label,
  placeholder,
  icon,
  options,
  value,
  onChange,
  error,
  picture,
  popular,
}: {
  label: string;
  /** Also the title of the list, such as "Choose a bank". */
  placeholder: string;
  icon: IconName;
  options: PickerOption[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  /** Draws a logo for a value, in place of the icon. */
  picture?: (value: string, size: number) => ReactNode;
  /** A grid of common choices above the full list. */
  popular?: { title: string; rest: string; values: string[] };
}) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const chosen = options.find((o) => o.value === value);
  const query = search.trim().toLowerCase();
  const found = options.filter((o) => `${o.label} ${o.detail ?? ''} ${o.keywords ?? ''}`.toLowerCase().includes(query));

  const close = () => {
    setOpen(false);
    setSearch('');
  };
  const choose = (next: string) => {
    onChange(next);
    close();
  };

  return (
    <View style={styles.wrap}>
      <Text variant="label">{label}</Text>
      <PressableScale
        accessibilityLabel={chosen ? `${label}, ${chosen.label}. Change` : placeholder}
        accessibilityHint={error}
        onPress={() => setOpen(true)}
        style={[
          styles.field,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.danger : colors.borderStrong,
          },
        ]}>
        {chosen && picture ? picture(chosen.value, 32) : null}
        <Text
          color={chosen ? 'textPrimary' : 'textSecondary'}
          numberOfLines={2}
          style={styles.grow}>
          {chosen?.label ?? placeholder}
        </Text>
        <Icon name="chevron-down" size={20} color="brandInk" />
      </PressableScale>
      <FieldError message={error} />

      <Sheet open={open} onClose={close} title={placeholder}>
        {options.length > 8 ? (
          <Input
            label="Search"
            placeholder="Type a name"
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
          />
        ) : null}
        {popular && !query ? (
          <>
            <Text variant="label" color="textSecondary">
              {popular.title}
            </Text>
            <View style={styles.grid}>
              {popular.values.map((name) => (
                <PressableScale
                  key={name}
                  accessibilityLabel={name}
                  accessibilityRole="radio"
                  aria-checked={name === value}
                  onPress={() => choose(name)}
                  style={styles.tile}>
                  {picture?.(name, 48)}
                  <Text variant="caption" center chrome numberOfLines={1}>
                    {name}
                  </Text>
                </PressableScale>
              ))}
            </View>
            <Text variant="label" color="textSecondary">
              {popular.rest}
            </Text>
          </>
        ) : null}
        <View style={options.length > 8 && styles.list}>
          {found.map((option) => (
            <PressableScale
              key={option.value}
              accessibilityLabel={
                option.detail ? `${option.label}, ${option.detail}` : option.label
              }
              accessibilityRole="radio"
              aria-checked={option.value === value}
              onPress={() => choose(option.value)}
              style={[styles.option, { borderBottomColor: colors.border }]}>
              {picture ? picture(option.value, 40) : <Icon name={icon} size={20} color="brandInk" />}
              <Text style={styles.grow}>{option.label}</Text>
              {option.detail ? (
                <Text variant="caption" color="textSecondary">
                  {option.detail}
                </Text>
              ) : null}
              {option.value === value ? (
                <Icon name="checkmark" size={20} color="brandInk" />
              ) : null}
            </PressableScale>
          ))}
          {found.length === 0 ? (
            <Text color="textSecondary" center style={styles.none}>
              Nothing with that name. Check the spelling.
            </Text>
          ) : null}
        </View>
      </Sheet>
    </View>
  );
}

/** Red words with an icon under a field. */
export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <View style={styles.error} accessibilityLiveRegion="polite">
      <Icon name="alert-circle" size={16} color="danger" />
      <Text variant="caption" color="danger" style={styles.grow}>
        {message}
      </Text>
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
    gap: spacing.md,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.lg },
  tile: { width: '33.33%', alignItems: 'center', gap: spacing.xs, minHeight: hitTarget },
  grow: { flex: 1 },
  list: { minHeight: 320 },
  option: {
    minHeight: hitTarget + 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderBottomWidth: 1,
  },
  none: { paddingVertical: spacing.xxl },
  error: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
