import { type ReactNode } from 'react';
import { type Control, Controller, type FieldPath, type FieldValues, useController } from 'react-hook-form';
import { View } from 'react-native';

import { ChoiceChips } from '@/components/choice-chips';
import { type Choice, ChoiceList } from '@/components/choice-list';
import { DateField } from '@/components/date-field';
import { PickerField, type PickerOption } from '@/components/picker-field';
import { Input, type InputProps, Text, type IconName } from '@/components/ui';
import { useAccount } from '@/services/queries';
import { usePreferences } from '@/store/preferences';
import { spacing } from '@/theme';
import { youHave } from '@/utils/account-text';
import { formatTyped } from '@/utils/money';

interface Bound<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
}

/** The inputs of the app, wired to React Hook Form. */
export function FormInput<T extends FieldValues>({
  control,
  name,
  clean = (text) => text,
  ...rest
}: Bound<T> & InputProps & { clean?: (text: string) => string }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Input
          {...rest}
          ref={field.ref}
          value={field.value}
          onChangeText={(text) => field.onChange(clean(text))}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}

/** Naira amount with commas. `quick` adds buttons for common amounts. */
export function FormAmount<T extends FieldValues>({
  control,
  name,
  label = 'Amount',
  quick = [],
  showBalance = true,
  hint,
}: Bound<T> & { label?: string; quick?: string[]; showBalance?: boolean; hint?: string }) {
  const account = useAccount();
  const hidden = usePreferences((s) => s.balanceHidden);
  const balance =
    showBalance && account.data && !hidden
      ? youHave(account.data)
      : undefined;
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View style={{ gap: spacing.md }}>
          <Input
            label={label}
            placeholder="0"
            prefix={<Text variant="title">{'\u20A6'}</Text>}
            ref={field.ref}
            value={field.value}
            onChangeText={(text) => field.onChange(formatTyped(text))}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            hint={hint ?? balance}
            keyboardType="decimal-pad"
            maxLength={14}
          />
          {quick.length > 0 ? (
            <ChoiceChips
              options={quick.map((value) => ({ value, label: `\u20A6${value}` }))}
              value={field.value}
              onChange={field.onChange}
            />
          ) : null}
        </View>
      )}
    />
  );
}

export function FormPicker<T extends FieldValues>({
  control,
  name,
  ...rest
}: Bound<T> & {
  label: string;
  placeholder: string;
  icon: IconName;
  options: PickerOption[];
  picture?: (value: string, size: number) => ReactNode;
}) {
  const { field, fieldState } = useController({ control, name });
  return (
    <PickerField
      {...rest}
      value={field.value}
      onChange={field.onChange}
      error={fieldState.error?.message}
    />
  );
}

export function FormDate<T extends FieldValues>({
  control,
  name,
  ...rest
}: Bound<T> & { label: string; firstDay?: number; lastDay?: number; hint?: string }) {
  const { field, fieldState } = useController({ control, name });
  return (
    <DateField
      {...rest}
      value={field.value}
      onChange={field.onChange}
      error={fieldState.error?.message}
    />
  );
}

export function FormChips<T extends FieldValues>({
  control,
  name,
  label,
  options,
}: Bound<T> & { label: string; options: readonly { value: string; label: string }[] }) {
  const { field } = useController({ control, name });
  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="label">{label}</Text>
      <ChoiceChips options={options} value={field.value} onChange={field.onChange} />
    </View>
  );
}

export function FormList<T extends FieldValues>({
  control,
  name,
  choices,
}: Bound<T> & { choices: Choice[] }) {
  const { field, fieldState } = useController({ control, name });
  return (
    <ChoiceList
      choices={choices}
      value={field.value}
      onChange={field.onChange}
      error={fieldState.error?.message}
    />
  );
}
