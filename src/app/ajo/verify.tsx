import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { z } from 'zod';

import { ScanRing, type ScanState } from '@/components/auth/scan-ring';
import { DemoNote } from '@/components/demo-note';
import { FormError } from '@/components/form-error';
import { FormChips, FormInput } from '@/components/form-fields';
import { Offline } from '@/components/offline';
import { StepScreen } from '@/components/step-screen';
import { Button, Card, Icon, Text } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { ajo, DEMO_CHECK, WORK } from '@/services/ajo';
import { auth } from '@/services/auth';
import { errorMessage } from '@/services/errors';
import { spacing } from '@/theme';
import { haptics } from '@/utils/haptics';
import { nameText, onlyDigits, phoneText } from '@/utils/schema';

const DONE = ['BVN', 'NIN'];

/** ID check for public circles: details first, then a face check. */
export default function VerifyScreen() {
  const [face, setFace] = useState(false);
  return face ? <Face /> : <Details onDone={() => setFace(true)} />;
}

const schema = z.object({
  work: z.string(),
  address: z.string().trim().min(8, 'Enter your full home address'),
  contact: nameText('Enter the name of someone who knows you'),
  phone: phoneText,
});

/** The answers live only in this form. They are never stored. */
function Details({ onDone }: { onDone: () => void }) {
  const online = useOnline();
  const { control, handleSubmit, reset, setError, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { work: WORK[0], address: '', contact: '', phone: '' },
  });
  const submit = handleSubmit(async (values) => {
    try {
      await ajo.checkDetails(values);
      onDone();
    } catch (error) {
      setError('root', { message: errorMessage(error) });
    }
  });
  return (
    <StepScreen
      title="Check your ID"
      body="This keeps public circles safe. You do it once."
      footer={
        <>
          <FormError message={formState.errors.root?.message} />
          <Button
            label="Continue"
            onPress={submit}
            loading={formState.isSubmitting}
            disabled={!online}
          />
        </>
      }>
      <Offline />
      <Card style={styles.card}>
        {DONE.map((name) => (
          <View key={name} accessible style={styles.row}>
            <Icon name="checkmark-circle" size={22} color="success" />
            <Text variant="label" style={styles.grow}>
              {name}
            </Text>
            <Text variant="caption" color="textSecondary">
              Done when you signed up
            </Text>
          </View>
        ))}
      </Card>
      <DemoNote
        text="Demo: do not type real details."
        action={{ label: 'Fill it in', onPress: () => reset(DEMO_CHECK) }}
      />
      <FormChips
        control={control}
        name="work"
        label="How do you make money?"
        options={WORK.map((value) => ({ value, label: value }))}
      />
      <FormInput
        control={control}
        name="address"
        label="Home address"
        placeholder="Number, street, area, state"
        autoComplete="off"
        maxLength={90}
      />
      <FormInput
        control={control}
        name="contact"
        label="Someone who knows you well"
        placeholder="First name and surname"
        hint="We may call them if you stop paying."
        autoComplete="off"
        maxLength={50}
      />
      <FormInput
        control={control}
        name="phone"
        clean={onlyDigits(11)}
        label="Their phone number"
        placeholder="0803 000 0000"
        keyboardType="phone-pad"
        autoComplete="off"
      />
    </StepScreen>
  );
}

/** A drawing only. The camera is never used. */
function Face() {
  const online = useOnline();
  const queryClient = useQueryClient();
  const [state, setState] = useState<ScanState>('ready');
  const [problem, setProblem] = useState<string | null>(null);
  const done = state === 'done';

  const scan = async (fail: boolean) => {
    if (!online) return setProblem('No internet. Connect and try again.');
    setProblem(null);
    setState('scanning');
    try {
      await auth.checkSelfie({ fail });
      await ajo.finishCheck();
      await queryClient.invalidateQueries({ queryKey: ['ajo-checked'] });
      haptics.success();
      setState('done');
    } catch (error) {
      haptics.error();
      setProblem(errorMessage(error));
      setState('failed');
    }
  };

  return (
    <StepScreen
      center
      title={done ? 'Your ID is checked' : state === 'scanning' ? 'Checking your face' : 'Now a quick selfie'}
      body={
        done
          ? 'You can now join and start public circles.'
          : 'We compare it with the picture on your NIN.'
      }
      footer={
        done ? (
          <Button label="Continue" onPress={() => (router.canGoBack() ? router.back() : router.replace('/ajo'))} />
        ) : (
          <Button
            icon="camera-outline"
            label={state === 'failed' ? 'Try again' : 'Take selfie'}
            loading={state === 'scanning'}
            onPress={() => scan(false)}
          />
        )
      }>
      <View style={styles.ring}>
        <ScanRing icon="happy-outline" state={state} />
      </View>
      <FormError message={problem} />
      {done ? null : (
        <DemoNote
          text="Demo: your camera is not used."
          action={
            state === 'ready'
              ? { label: 'Show a failed check', onPress: () => scan(true) }
              : undefined
          }
        />
      )}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  grow: { flex: 1 },
  ring: { alignItems: 'center' },
});
