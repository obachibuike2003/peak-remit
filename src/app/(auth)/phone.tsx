import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { StepScreen } from '@/components/step-screen';
import { DemoNote } from '@/components/demo-note';
import { FormError } from '@/components/form-error';
import { Button, Input } from '@/components/ui';
import { auth } from '@/services/auth';
import { errorMessage } from '@/services/errors';
import { useSession } from '@/store/session';
import { cleanPhone, isNigerianMobile } from '@/utils/phone';

const schema = z.object({
  phone: z
    .string()
    .transform(cleanPhone)
    .refine((phone) => phone.length > 0, 'Enter your phone number')
    .refine(
      (phone) => phone.length === 0 || isNigerianMobile(phone),
      'Enter an 11-digit Nigerian number, like 0803 555 0142',
    ),
});

export default function PhoneScreen() {
  const { purpose } = useLocalSearchParams<{ purpose?: 'signup' | 'login' }>();
  const login = purpose === 'login';
  const setPhone = useSession((s) => s.setPhone);
  const [problem, setProblem] = useState<string | null>(null);
  const { control, handleSubmit, setValue, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { phone: '' },
  });

  const submit = handleSubmit(async ({ phone }) => {
    setProblem(null);
    try {
      if (!login) await auth.sendCode();
      setPhone(phone);
      if (login) router.push('/sign-in');
      else router.push({ pathname: '/code', params: { purpose: 'signup' } });
    } catch (error) {
      setProblem(errorMessage(error));
    }
  });

  return (
    <StepScreen
      step={login ? undefined : 1}
      title={login ? 'Log in' : 'What is your phone number?'}
      body={
        login
          ? 'Enter the phone number you signed up with.'
          : 'We will send a code to check that it is yours.'
      }
      footer={<Button label="Continue" onPress={submit} loading={formState.isSubmitting} />}>
      <FormError message={problem} />
      <Controller
        control={control}
        name="phone"
        render={({ field, fieldState }) => (
          <Input
            label="Phone number"
            placeholder="0803 555 0142"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            error={fieldState.error?.message}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            maxLength={18}
            returnKeyType="done"
            onSubmitEditing={() => submit()}
          />
        )}
      />
      <DemoNote
        text="Demo: any made-up number works."
        action={{
          label: 'Fill it in',
          onPress: () => setValue('phone', '08035550142', { shouldValidate: true }),
        }}
      />
    </StepScreen>
  );
}
