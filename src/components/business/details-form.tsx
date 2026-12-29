import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { type ReactNode } from 'react';
import {
  type Control,
  type DefaultValues,
  type FieldValues,
  useController,
  useForm,
} from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { z } from 'zod';

import { DemoNote } from '@/components/demo-note';
import { FormError } from '@/components/form-error';
import { FormChips, FormInput, FormPicker } from '@/components/form-fields';
import { FieldError } from '@/components/picker-field';
import { Button, Icon, PressableScale, Text } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { useTheme } from '@/hooks/use-theme';
import { business, BUSINESS_TYPES, BUSINESS_WORK, DEMO_BUSINESS, PAPERS } from '@/services/business';
import { errorMessage } from '@/services/errors';
import { type Tier } from '@/services/types';
import { hitTarget, radius, spacing } from '@/theme';
import { haptics } from '@/utils/haptics';
import { digitsText, nameText, onlyDigits, pick } from '@/utils/schema';

const asOptions = (values: string[]) => values.map((value) => ({ value, label: value }));

/** One level's questions. The typed numbers live only in this form. */
function Questions<T extends FieldValues>({
  schema,
  empty,
  demo,
  save,
  children,
}: {
  schema: z.ZodType<T, T>;
  empty: DefaultValues<T>;
  demo: T;
  save: (values: T) => Promise<void>;
  children: (control: Control<T>) => ReactNode;
}) {
  const online = useOnline();
  const queryClient = useQueryClient();
  const { control, handleSubmit, setError, reset, formState } = useForm<T>({
    resolver: zodResolver(schema),
    defaultValues: empty,
  });
  const submit = handleSubmit(async (values) => {
    if (!online) return setError('root', { message: 'No internet. Connect and try again.' });
    try {
      await save(values);
      haptics.success();
      await queryClient.invalidateQueries();
    } catch (error) {
      setError('root', { message: errorMessage(error) });
    }
  });
  return (
    <View style={styles.form}>
      <DemoNote
        text="Demo: do not type real numbers."
        action={{ label: 'Fill it in', onPress: () => reset(demo) }}
      />
      {children(control)}
      <FormError message={formState.errors.root?.message} />
      <Button label="Send for checking" loading={formState.isSubmitting} onPress={submit} />
    </View>
  );
}

const registerSchema = z.object({
  name: nameText('Enter your business name'),
  type: pick('Choose the type'),
  cac: digitsText(7, 'CAC number'),
});

function Register() {
  const { name, type, cac } = DEMO_BUSINESS;
  return (
    <Questions<z.infer<typeof registerSchema>>
      schema={registerSchema}
      empty={{ name: '', type: BUSINESS_TYPES[0], cac: '' }}
      demo={{ name, type, cac }}
      save={business.register}>
      {(control) => (
        <>
          <FormInput
            control={control}
            name="name"
            label="Business name"
            placeholder="As it is on your CAC paper"
            maxLength={50}
          />
          <FormChips
            control={control}
            name="type"
            label="Type of business"
            options={asOptions(BUSINESS_TYPES)}
          />
          <FormInput
            control={control}
            name="cac"
            clean={onlyDigits(7)}
            label="CAC number"
            placeholder="7 digits"
            hint="The number CAC gave you when you registered."
            keyboardType="number-pad"
            autoComplete="off"
          />
        </>
      )}
    </Questions>
  );
}

const describeSchema = z.object({
  work: pick('Choose what your business does'),
  address: z.string().trim().min(8, 'Enter the full address'),
  tax: digitsText(10, 'tax number'),
});

function Describe() {
  const { work, address, tax } = DEMO_BUSINESS;
  return (
    <Questions<z.infer<typeof describeSchema>>
      schema={describeSchema}
      empty={{ work: '', address: '', tax: '' }}
      demo={{ work, address, tax }}
      save={business.describe}>
      {(control) => (
        <>
          <FormPicker
            control={control}
            name="work"
            label="What does your business do?"
            placeholder="Choose the kind of work"
            icon="storefront-outline"
            options={asOptions(BUSINESS_WORK)}
          />
          <FormInput
            control={control}
            name="address"
            label="Business address"
            placeholder="Number, street, area, state"
            maxLength={90}
          />
          <FormInput
            control={control}
            name="tax"
            clean={onlyDigits(10)}
            label="Tax number (TIN)"
            placeholder="10 digits"
            keyboardType="number-pad"
            autoComplete="off"
          />
        </>
      )}
    </Questions>
  );
}

const proveSchema = z.object({
  owner: nameText("Enter the owner's full name"),
  share: z.string().refine((text) => Number(text) >= 1 && Number(text) <= 100, 'Enter 1 to 100'),
  papers: z.array(z.string()).length(PAPERS.length, 'Add all the papers'),
});
type Proof = z.infer<typeof proveSchema>;

function Prove() {
  const { owner, share } = DEMO_BUSINESS;
  return (
    <Questions<Proof>
      schema={proveSchema}
      empty={{ owner: '', share: '', papers: [] }}
      demo={{ owner, share, papers: PAPERS.map((p) => p.id) }}
      save={business.prove}>
      {(control) => (
        <>
          <FormInput
            control={control}
            name="owner"
            label="Main owner's full name"
            placeholder="First name and surname"
            maxLength={50}
          />
          <FormInput
            control={control}
            name="share"
            clean={onlyDigits(3)}
            label="How much of the business do they own? (%)"
            placeholder="1 to 100"
            keyboardType="number-pad"
          />
          <Papers control={control} />
        </>
      )}
    </Questions>
  );
}

function Papers({ control }: { control: Control<Proof> }) {
  const { colors } = useTheme();
  const { field, fieldState } = useController({ control, name: 'papers' });
  return (
    <View style={styles.papers}>
      <Text variant="label">Business papers</Text>
      <Text variant="caption" color="textSecondary">
        The real app will ask for photos. This demo takes none, so just tap each one.
      </Text>
      {PAPERS.map(({ id, title }) => {
        const added = field.value.includes(id);
        const edge = added ? 'success' : fieldState.error ? 'danger' : 'borderStrong';
        return (
          <PressableScale
            key={id}
            accessibilityRole="checkbox"
            accessibilityLabel={title}
            aria-checked={added}
            onPress={() =>
              field.onChange(added ? field.value.filter((p) => p !== id) : [...field.value, id])
            }
            style={[styles.paper, { backgroundColor: colors.surface, borderColor: colors[edge] }]}>
            <Icon
              name={added ? 'checkmark-circle' : 'document-text-outline'}
              size={22}
              color={added ? 'success' : 'brandInk'}
            />
            <Text style={styles.grow}>{title}</Text>
            <Text variant="label" color={added ? 'success' : 'brandInk'}>
              {added ? 'Added' : 'Add'}
            </Text>
          </PressableScale>
        );
      })}
      <FieldError message={fieldState.error?.message} />
    </View>
  );
}

/** The questions that lead to the next level. */
export function DetailsForm({ next }: { next: Tier }) {
  if (next === 3) return <Register />;
  if (next === 4) return <Describe />;
  return <Prove />;
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  papers: { gap: spacing.sm },
  paper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: hitTarget + spacing.sm,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  grow: { flex: 1 },
});
