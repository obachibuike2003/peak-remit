import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DemoNote } from '@/components/demo-note';
import { FormError } from '@/components/form-error';
import { Offline } from '@/components/offline';
import { StepScreen } from '@/components/step-screen';
import { Button, Card, Icon, type IconName, Input, Text } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { errorMessage } from '@/services/errors';
import { DEMO_KEY, trader } from '@/services/trader';
import { type ColorName, spacing } from '@/theme';

const PERMISSIONS: { icon: IconName; color: ColorName; text: string }[] = [
  { icon: 'checkmark-circle', color: 'success', text: 'Turn on: P2P orders and ads' },
  { icon: 'close-circle', color: 'danger', text: 'Keep off: withdrawals and transfers' },
];

/** Links Bybit. It only accepts the demo key, and what is typed is not kept. */
export default function ConnectScreen() {
  const online = useOnline();
  const queryClient = useQueryClient();
  const [key, setKey] = useState('');
  const [secret, setSecret] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const connect = async () => {
    if (!key || !secret) return setProblem('Fill in the key and the secret.');
    setBusy(true);
    setProblem(null);
    try {
      await trader.connect(key, secret);
      await queryClient.invalidateQueries({ queryKey: ['trader'] });
      router.dismissTo('/bot');
    } catch (error) {
      setKey('');
      setSecret('');
      setProblem(errorMessage(error));
      setBusy(false);
    }
  };

  return (
    <StepScreen
      title="Connect Bybit"
      body="An API key lets the bot trade for you without your Bybit password."
      footer={
        <>
          <FormError message={problem} />
          <Button label="Connect" loading={busy} disabled={!online} onPress={connect} />
        </>
      }>
      <Offline />
      <DemoNote
        text="Demo: do not type a real key."
        action={{
          label: 'Use demo key',
          onPress: () => {
            setProblem(null);
            setKey(DEMO_KEY.key);
            setSecret(DEMO_KEY.secret);
          },
        }}
      />
      <Input
        label="API key"
        placeholder="Demo key only"
        value={key}
        onChangeText={setKey}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        maxLength={64}
      />
      <Input
        label="API secret"
        placeholder="Demo secret only"
        value={secret}
        onChangeText={setSecret}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        maxLength={64}
      />
      <Card style={styles.card}>
        <Text variant="label">When you make a key on Bybit</Text>
        {PERMISSIONS.map(({ icon, color, text }) => (
          <View key={text} style={styles.row}>
            <Icon name={icon} size={20} color={color} />
            <Text style={styles.grow}>{text}</Text>
          </View>
        ))}
        <Text variant="caption" color="textSecondary">
          Then nobody can use the key to take your USDT out of Bybit.
        </Text>
      </Card>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  grow: { flex: 1 },
});
