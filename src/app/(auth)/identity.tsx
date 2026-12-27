import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { StepScreen } from '@/components/step-screen';
import { DemoNote } from '@/components/demo-note';
import { FormError } from '@/components/form-error';
import { Button, Input } from '@/components/ui';
import { auth, DEMO } from '@/services/auth';
import { errorMessage } from '@/services/errors';

const elevenDigits = (name: string) =>
  z
    .string()
    .min(1, `Enter your ${name}`)
    .regex(/^\d{11}$/, `Your ${name} has 11 digits. Check and try again.`);

const schema = z.object({ bvn: elevenDigits('BVN'), nin: elevenDigits('NIN') });

const FIELDS = [
  { name: 'bvn', label: 'BVN' },
  { name: 'nin', label: 'NIN' },
] as const;

/** The form is the only place these numbers exist. They are never stored. */
export default function IdentityScreen() {
  const [problem, setProblem] = useState<string | null>(null);
  const { control, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { bvn: '', nin: '' },
  });

  const submit = handleSubmit(async (values) => {
    setProblem(null);
    try {
      await auth.checkIdentity(values);
      reset();
      router.push('/selfie');
    } catch (error) {
      setProblem(errorMessage(error));
    }
  });

  return (
    <StepScreen
      step={3}
      title="Confirm who you are"
      body="Banks in Nigeria must check your BVN and NIN."
      footer={<Button label="Continue" onPress={submit} loading={formState.isSubmitting} />}>
      <DemoNote
        text="Demo: do not type your real BVN or NIN."
        action={{
          label: 'Use demo numbers',
          onPress: () => {
            setProblem(null);
            reset({ bvn: DEMO.bvn, nin: DEMO.nin });
          },
        }}
      />
      <FormError message={problem} />
      {FIELDS.map(({ name, label }) => (
        <Controller
          key={name}
          control={control}
          name={name}
          render={({ field, fieldState }) => (
            <Input
              label={label}
              placeholder="11 digits"
              value={field.value}
              onChangeText={(text) => field.onChange(text.replace(/\D/g, ''))}
              onBlur={field.onBlur}
              ref={field.ref}
              error={fieldState.error?.message}
              keyboardType="number-pad"
              autoComplete="off"
              maxLength={11}
            />
          )}
        />
      ))}
    </StepScreen>
  );
}
