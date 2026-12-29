import { useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AccountDetails } from '@/components/account-details';
import { Menu, MenuRow } from '@/components/menu';
import { SwitchRow } from '@/components/switch-row';
import { TabScreen } from '@/components/tab-screen';
import { Bubble, Button, Card, LoadError, Sheet, Skeleton, Text } from '@/components/ui';
import { bank } from '@/services/bank';
import { useAccount, useProfile, useSales, useTrader } from '@/services/queries';
import { levelOf } from '@/services/tiers';
import { usePreferences } from '@/store/preferences';
import { useSession } from '@/store/session';
import { radius, spacing } from '@/theme';

export default function ProfileScreen() {
  const signOut = useSession((s) => s.signOut);
  const business = useSession((s) => s.accountKind === 'business');
  const trader = useTrader(false, business).data;
  const toSend = useSales(business).data?.filter((s) => s.status === 'paid').length;
  const { darkMode, setDarkMode } = usePreferences();
  const queryClient = useQueryClient();
  const account = useAccount();
  const { data, isError, refetch } = useProfile();
  const [open, setOpen] = useState<'account' | 'leave' | null>(null);
  const close = () => setOpen(null);

  const leave = () => {
    close();
    signOut();
    queryClient.clear();
    // The next log in starts on the personal account.
    void bank.openAccount('personal');
  };

  return (
    <TabScreen title="Profile">
      {isError ? (
        <LoadError what="your profile" onRetry={refetch} />
      ) : !data ? (
        <Skeleton height={92} round={radius.card} />
      ) : (
        <Card style={styles.person}>
          <View aria-hidden>
            <Bubble size={60}>
              <Image
                source={require('@/assets/avatar/avatar.png')}
                style={styles.photo}
              />
            </Bubble>
          </View>
          <View style={styles.words}>
            <Text variant="heading" numberOfLines={2}>
              {data.name}
            </Text>
            <Text variant="caption" color="textSecondary" numeric>
              {data.phone}
            </Text>
          </View>
        </Card>
      )}

      <Menu title="Account">
        <MenuRow
          icon="ribbon-outline"
          title="Account level"
          side={data ? levelOf(business ? 'business' : 'personal', data.tier).name : undefined}
          onPress={() => router.push('/account/tier')}
        />
        <MenuRow
          icon="wallet-outline"
          title="Account number"
          onPress={() => setOpen('account')}
        />
        <MenuRow
          icon="shield-checkmark-outline"
          title="Security"
          detail="Passcode, PIN and freeze"
          onPress={() => router.push('/account/security')}
        />
      </Menu>

      {business ? (
        <Menu title="Business">
          <MenuRow
            icon="briefcase-outline"
            title="Business details"
            detail="Add them to reach Level 5"
            onPress={() => router.push('/account/business')}
          />
          <MenuRow
            icon="bot-outline"
            title="P2P autopay"
            detail="The bot pays your Bybit orders"
            side={trader ? (trader.running ? 'On' : 'Off') : undefined}
            onPress={() => router.push('/bot')}
          />
          <MenuRow
            icon="cube-outline"
            title="Orders to deliver"
            detail="Buyers who used Pay on delivery"
            side={toSend ? `${toSend} to send` : undefined}
            onPress={() => router.push('/sales')}
          />
        </Menu>
      ) : null}

      <Menu title="App">
        <SwitchRow
          title="Dark mode"
          body="Easier on your eyes at night"
          value={darkMode}
          onChange={setDarkMode}
        />
        <MenuRow
          icon="notifications-outline"
          title="Notifications"
          onPress={() => router.push('/notifications/settings')}
        />
      </Menu>

      <Menu title="More">
        <MenuRow
          icon="chatbubble-ellipses-outline"
          title="Help"
          detail="Chat, or report a payment"
          onPress={() => router.push('/support')}
        />
        <MenuRow
          icon="gift-outline"
          title="Invite friends"
          onPress={() => router.push('/invite')}
        />
      </Menu>

      <Button
        variant="secondary"
        icon="log-out-outline"
        label="Log out"
        onPress={() => setOpen('leave')}
      />

      <Sheet open={open === 'account'} onClose={close} title="Your account">
        {account.data ? (
          <AccountDetails account={account.data} />
        ) : account.isError ? (
          <LoadError what="your account" onRetry={account.refetch} />
        ) : (
          <Skeleton height={160} round={radius.panel} />
        )}
      </Sheet>
      <Sheet open={open === 'leave'} onClose={close} title="Log out?">
        <Text color="textSecondary">You will need your passcode to come back in.</Text>
        <Button label="Yes, log out" onPress={leave} />
        <Button variant="secondary" label="Stay logged in" onPress={close} />
      </Sheet>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  person: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, padding: spacing.lg },
  photo: { width: 48, height: 48 },
  words: { flex: 1, gap: 2 },
});
