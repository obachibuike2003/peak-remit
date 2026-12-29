import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Art, type ArtName } from '@/components/art';
import { PersonRow } from '@/components/person-row';
import { SERVICES } from '@/components/service-catalog';
import { ServiceGrid } from '@/components/service-grid';
import { TabScreen } from '@/components/tab-screen';
import { Card, Icon, LoadError, PressableScale, Skeleton, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useWithdraw } from '@/hooks/use-withdraw';
import { useRecipients } from '@/services/queries';
import { useSession } from '@/store/session';
import { useTransfer } from '@/store/transfer';
import { radius, spacing } from '@/theme';

const BILLS = SERVICES.filter((s) =>
  ['airtime', 'data', 'electricity', 'tv', 'betting', 'education', 'flights', 'international'].includes(
    s.id,
  ),
);

export default function PaymentsScreen() {
  const { colors } = useTheme();
  const withdraw = useWithdraw();
  const start = useTransfer((s) => s.start);
  const recipients = useRecipients();

  const business = useSession((s) => s.accountKind === 'business');

  const actions: { icon: ArtName; title: string; body: string; onPress: () => void }[] = [
    {
      icon: 'money-out',
      title: 'Send money',
      body: 'To any bank in Nigeria',
      onPress: () => router.push('/send'),
    },
    {
      icon: 'escrow',
      title: 'Pay on delivery',
      body: 'The vendor is paid when your goods come',
      onPress: () => router.push('/escrow'),
    },
    ...(business
      ? [
          {
            icon: 'escrow' as const,
            title: 'Orders to deliver',
            body: 'Send goods to buyers and get paid',
            onPress: () => router.push('/sales'),
          },
        ]
      : []),
    {
      icon: 'money-in',
      title: 'Withdraw',
      body: 'To your own account at another bank',
      onPress: withdraw,
    },
    {
      icon: 'budget',
      title: 'Statement',
      body: 'See or share your account history',
      onPress: () => router.push('/statement'),
    },
  ];
  const line = { borderTopWidth: 1, borderTopColor: colors.border };

  return (
    <TabScreen title="Payments">
      <Card style={styles.card}>
        {actions.map(({ icon, title, body, onPress }, i) => (
          <PressableScale
            key={title}
            accessibilityLabel={title}
            accessibilityHint={body}
            onPress={onPress}
            style={[styles.row, i > 0 && line]}>
            <Art name={icon} />
            <View style={styles.words}>
              <Text variant="label">{title}</Text>
              <Text variant="caption" color="textSecondary">
                {body}
              </Text>
            </View>
            <Icon name="chevron-forward" size={18} color="brandInk" />
          </PressableScale>
        ))}
      </Card>

      <Text variant="heading" accessibilityRole="header">
        Send again
      </Text>
      {recipients.isError ? (
        <LoadError what="your people" onRetry={recipients.refetch} />
      ) : !recipients.data ? (
        <Skeleton height={200} round={radius.card} />
      ) : (
        <Card style={styles.card}>
          {recipients.data.slice(0, 3).map((person, i) => (
            <View key={person.bank + person.account} style={i > 0 && line}>
              <PersonRow
                person={person}
                onPress={() => {
                  start(person);
                  router.push('/send/amount');
                }}
              />
            </View>
          ))}
        </Card>
      )}

      <Text variant="heading" accessibilityRole="header">
        Pay for things
      </Text>
      <ServiceGrid services={BILLS} />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  words: { flex: 1, gap: 2 },
});
