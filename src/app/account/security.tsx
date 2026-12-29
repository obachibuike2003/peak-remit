import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DetailScreen } from '@/components/detail-screen';
import { FormError } from '@/components/form-error';
import { Menu, MenuRow } from '@/components/menu';
import { PinSheet } from '@/components/pin-sheet';
import { SwitchRow } from '@/components/switch-row';
import { Button, Card, Icon, LoadError, PressableScale, Sheet, Skeleton, Text } from '@/components/ui';
import { useAct } from '@/hooks/use-act';
import { useTheme } from '@/hooks/use-theme';
import { profile } from '@/services/profile';
import { useDevices, useProfile } from '@/services/queries';
import { usePreferences } from '@/store/preferences';
import { hitTarget, radius, spacing } from '@/theme';

export default function SecurityScreen() {
  const { colors } = useTheme();
  const { changed } = useLocalSearchParams<{ changed?: string }>();
  const { biometric, setBiometric } = usePreferences();
  const me = useProfile();
  const devices = useDevices();
  const act = useAct();
  const [freezing, setFreezing] = useState(false);
  const [unfreezing, setUnfreezing] = useState(false);

  const freeze = async () => {
    if (await act.run('freeze', () => profile.setFrozen(true))) setFreezing(false);
  };

  return (
    <DetailScreen title="Security">
      {changed ? (
        <View
          accessibilityLiveRegion="polite"
          style={[styles.done, { backgroundColor: colors.successTint }]}>
          <Icon name="checkmark-circle" size={20} color="success" />
          <Text variant="label" color="success">
            Your {changed} is changed.
          </Text>
        </View>
      ) : null}

      <Menu>
        <MenuRow
          icon="keypad-outline"
          title="Change passcode"
          detail="For logging in"
          onPress={() => router.push('/account/change-code?kind=passcode')}
        />
        <MenuRow
          icon="lock-closed-outline"
          title="Change PIN"
          detail="For sending money"
          onPress={() => router.push('/account/change-code?kind=PIN')}
        />
        <SwitchRow
          title="Fingerprint or face"
          body="Log in without your passcode"
          value={biometric}
          onChange={setBiometric}
        />
      </Menu>

      <Text variant="heading" accessibilityRole="header">
        Your phones
      </Text>
      {devices.isError ? (
        <LoadError what="your phones" onRetry={devices.refetch} />
      ) : !devices.data ? (
        <Skeleton height={130} round={radius.card} />
      ) : (
        <Menu>
          {devices.data.map((device) => (
            <View key={device.id} style={styles.device}>
              <Icon name="phone-portrait-outline" size={24} color="brandInk" />
              <View style={styles.words}>
                <Text variant="label">{device.name}</Text>
                <Text variant="caption" color="textSecondary">
                  {device.detail}
                </Text>
              </View>
              {device.current ? null : (
                <PressableScale
                  accessibilityLabel={`Remove ${device.name}`}
                  disabled={act.busy !== null}
                  onPress={() => act.run(device.id, () => profile.removeDevice(device.id))}
                  style={styles.remove}>
                  <Text variant="label" color="brandInk">
                    {act.busy === device.id ? 'Removing...' : 'Remove'}
                  </Text>
                </PressableScale>
              )}
            </View>
          ))}
        </Menu>
      )}
      <FormError message={freezing ? null : act.problem} />

      <Text variant="heading" accessibilityRole="header">
        Freeze account
      </Text>
      {me.isError ? (
        <LoadError what="your account" onRetry={me.refetch} />
      ) : !me.data ? (
        <Skeleton height={130} round={radius.card} />
      ) : (
        <Card style={styles.freeze}>
          <Text color="textSecondary">
            {me.data.frozen
              ? 'No money can leave. You can still receive money.'
              : 'Lost your phone, or see a payment you do not know? Stop all money from leaving.'}
          </Text>
          <Button
            variant={me.data.frozen ? 'primary' : 'secondary'}
            icon={me.data.frozen ? 'lock-open-outline' : 'snow-outline'}
            label={me.data.frozen ? 'Unfreeze my account' : 'Freeze my account'}
            onPress={() => {
              act.clear();
              if (me.data?.frozen) setUnfreezing(true);
              else setFreezing(true);
            }}
          />
        </Card>
      )}

      <Sheet open={freezing} onClose={() => setFreezing(false)} title="Freeze your account?">
        <Text color="textSecondary">
          Transfers, bills and all other payments will stop. Money can still come in. You will need your PIN to
          unfreeze it.
        </Text>
        <FormError message={act.problem} />
        <Button label="Yes, freeze it" loading={act.busy === 'freeze'} onPress={freeze} />
        <Button variant="secondary" label="Not now" onPress={() => setFreezing(false)} />
      </Sheet>
      <PinSheet
        open={unfreezing}
        onClose={() => setUnfreezing(false)}
        body="To unfreeze your account."
        work={() => profile.setFrozen(false)}
      />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  done: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  device: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    minHeight: hitTarget,
  },
  words: { flex: 1, gap: 2 },
  remove: { minHeight: hitTarget, justifyContent: 'center', paddingLeft: spacing.md },
  freeze: { padding: spacing.lg, gap: spacing.lg },
});
