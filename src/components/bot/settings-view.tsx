import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { FormError } from '@/components/form-error';
import { Button, Card, Icon, Sheet, Text } from '@/components/ui';
import { trader as service } from '@/services/trader';
import { spacing } from '@/theme';

import { type Act } from '@/hooks/use-act';

export function SettingsView({ act }: { act: Act }) {
  const [leaving, setLeaving] = useState(false);
  return (
    <>
      <Card style={styles.bybit}>
        <Icon name="information-circle-outline" size={22} color="brandInk" />
        <Text variant="label" style={styles.words}>
          Set your prices and limits on Bybit. The bot pays the orders that come in.
        </Text>
      </Card>

      <FormError message={leaving ? null : act.problem} />

      <Button
        variant="secondary"
        icon="unlink-outline"
        label="Disconnect Bybit"
        onPress={() => {
          act.clear();
          setLeaving(true);
        }}
      />
      <Sheet open={leaving} onClose={() => setLeaving(false)} title="Disconnect Bybit?">
        <Text color="textSecondary">
          The bot will stop. Your USDT stays in your Bybit account. Delete the key on Bybit too.
        </Text>
        <FormError message={act.problem} />
        <Button
          label="Yes, disconnect"
          loading={act.busy === 'leave'}
          onPress={() => act.run('leave', service.disconnect)}
        />
        <Button variant="secondary" label="Stay connected" onPress={() => setLeaving(false)} />
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  bybit: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  words: { flex: 1 },
});
