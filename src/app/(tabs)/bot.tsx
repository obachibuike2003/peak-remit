import { router, useIsFocused } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { InsightsView } from '@/components/bot/insights-view';
import { OrdersView } from '@/components/bot/orders-view';
import { SettingsView } from '@/components/bot/settings-view';
import { TransfersView } from '@/components/bot/transfers-view';
import { useAct } from '@/hooks/use-act';
import { CardShine } from '@/components/card-shine';
import { DemoNote } from '@/components/demo-note';
import { FormError } from '@/components/form-error';
import { TabScreen } from '@/components/tab-screen';
import {
  Bubble,
  Button,
  Card,
  Gloss,
  Icon,
  type IconName,
  LoadError,
  PressableScale,
  Sheet,
  Skeleton,
  Text,
} from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { useAccount, useBotOrders, useTrader } from '@/services/queries';
import { formatUsdt, trader as service } from '@/services/trader';
import { type Trader } from '@/services/types';
import { usePreferences } from '@/store/preferences';
import { elevation, hitTarget, radius, spacing } from '@/theme';
import { formatNaira } from '@/utils/money';

const STEPS: { icon: IconName; title: string; body: string }[] = [
  { icon: 'key-outline', title: 'Connect Bybit', body: 'With an API key that cannot withdraw' },
  { icon: 'play-outline', title: 'Turn the bot on', body: 'Your prices and limits stay on Bybit' },
  { icon: 'flash-outline', title: 'It pays sellers for you', body: 'You can approve each order, or let it pay by itself' },
];

const PARTS = [
  { name: 'Orders', icon: 'receipt-outline' },
  { name: 'Insights', icon: 'bar-chart-outline' },
  { name: 'Transfers', icon: 'swap-horizontal-outline' },
  { name: 'Settings', icon: 'settings-outline' },
] as const satisfies readonly { name: string; icon: IconName }[];
type Part = (typeof PARTS)[number]['name'];

const DEMO_ORDERS = [
  { kind: 'buy', label: 'A new order' },
  { kind: 'failed', label: 'A payment that fails' },
] as const;

export default function BotScreen() {
  const { data, isError, refetch } = useTrader(useIsFocused());
  return (
    <TabScreen title="Bot">
      {isError ? (
        <LoadError what="your bot" onRetry={refetch} />
      ) : !data ? (
        <Skeleton height={360} round={radius.card} />
      ) : data.connected ? (
        <Dashboard trader={data} />
      ) : (
        <Welcome />
      )}
    </TabScreen>
  );
}

function Dashboard({ trader }: { trader: Trader }) {
  const orders = useBotOrders(useIsFocused());
  const act = useAct();
  const [part, setPart] = useState<Part>('Orders');
  const [trying, setTrying] = useState(false);

  return (
    <>
      <Hero trader={trader} onStop={() => act.run('stop', service.stop)} />
      <Parts
        part={part}
        onPart={(next) => {
          act.clear();
          setPart(next);
        }}
      />

      {part === 'Settings' ? (
        <SettingsView act={act} />
      ) : orders.isError ? (
        <LoadError what="your orders" onRetry={orders.refetch} />
      ) : !orders.data ? (
        <Skeleton height={260} round={radius.card} />
      ) : part === 'Orders' ? (
        <>
          {trader.running ? (
            <DemoNote
              text="Demo: act out a new order."
              action={{
                label: 'Try it',
                onPress: () => {
                  act.clear();
                  setTrying(true);
                },
              }}
            />
          ) : null}
          <OrdersView trader={trader} orders={orders.data} act={act} />
        </>
      ) : part === 'Insights' ? (
        <InsightsView orders={orders.data} />
      ) : (
        <TransfersView orders={orders.data} />
      )}

      <Sheet open={trying} onClose={() => setTrying(false)} title="Try a demo order">
        <Text color="textSecondary">Nothing here talks to Bybit. No real money moves.</Text>
        <FormError message={act.problem} />
        {DEMO_ORDERS.map(({ kind, label }) => (
          <Button
            key={kind}
            variant="secondary"
            label={label}
            disabled={act.busy !== null}
            loading={act.busy === kind}
            onPress={async () => {
              if (await act.run(kind, () => service.demoOrder(kind))) setTrying(false);
            }}
          />
        ))}
      </Sheet>
    </>
  );
}

/** Red card with the balance the bot pays from, and the start or stop button. */
function Hero({ trader, onStop }: { trader: Trader; onStop: () => Promise<boolean> }) {
  const { colors } = useTheme();
  const account = useAccount();
  const hidden = usePreferences((s) => s.balanceHidden);
  const [stopping, setStopping] = useState(false);
  const [busy, setBusy] = useState(false);
  const { running, usdt } = trader;
  const dots = '\u2022\u2022\u2022\u2022\u2022\u2022';
  return (
    <View style={[styles.hero, elevation.high, { backgroundColor: colors.brand }]}>
      <CardShine />
      <View style={styles.top}>
        <Icon name={running ? 'pulse' : 'pause'} size={18} color="onBrand" />
        <Text variant="label" color="onBrand" style={styles.words}>
          {running ? 'Bot is on' : 'Bot is off'}
        </Text>
        <PressableScale
          accessibilityLabel={running ? 'Stop the bot' : 'Start the bot'}
          onPress={() => (running ? setStopping(true) : router.push('/bot/pin'))}
          style={[styles.power, { backgroundColor: colors.control }]}>
          <Icon name={running ? 'stop' : 'play'} size={18} color="controlInk" />
          <Text variant="button" color="controlInk" chrome>
            {running ? 'Stop' : 'Start'}
          </Text>
        </PressableScale>
      </View>
      <View>
        <Text variant="label" color="onBrand">
          The bot pays from
        </Text>
        <Text variant="hero" color="onBrand" numeric chrome numberOfLines={1} adjustsFontSizeToFit>
          {hidden || !account.data ? `\u20A6 ${dots}` : formatNaira(account.data.balance)}
        </Text>
        <Text variant="label" color="onBrand" numeric>
          {hidden ? dots : formatUsdt(usdt)} USDT on Bybit (demo)
        </Text>
      </View>

      <Sheet open={stopping} onClose={() => setStopping(false)} title="Stop the bot?">
        <Text color="textSecondary">
          It will not take new orders. Payments that have started will finish.
        </Text>
        <Button
          label="Yes, stop"
          loading={busy}
          onPress={async () => {
            setBusy(true);
            const stopped = await onStop();
            setBusy(false);
            if (stopped) setStopping(false);
          }}
        />
        <Button variant="secondary" label="Keep it on" onPress={() => setStopping(false)} />
      </Sheet>
    </View>
  );
}

/** Orders, Insights, Transfers and Settings. */
function Parts({ part, onPart }: { part: Part; onPart: (part: Part) => void }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      style={[styles.parts, { backgroundColor: colors.brandTint }]}>
      {PARTS.map(({ name, icon }) => {
        const on = name === part;
        const ink = on ? 'onBrand' : 'textPrimary';
        return (
          <PressableScale
            key={name}
            accessibilityRole="tab"
            accessibilityLabel={name}
            accessibilityState={{ selected: on }}
            onPress={() => onPart(name)}
            style={styles.part}>
            {on ? <Gloss round={radius.panel} /> : null}
            <Icon name={icon} size={20} color={ink} />
            <Text variant="tab" color={ink} chrome numberOfLines={1}>
              {name}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

function Welcome() {
  const { colors } = useTheme();
  return (
    <>
      <View style={[styles.intro, elevation.high, { backgroundColor: colors.brand }]}>
        <CardShine />
        <View style={[styles.face, { backgroundColor: colors.control }]}>
          <Icon name="bot-outline" size={34} color="controlInk" />
        </View>
        <View style={styles.words}>
          <Text variant="heading" color="onBrand">
            Pays your Bybit orders
          </Text>
          <Text variant="label" color="onBrand">
            Connect once, then turn it on.
          </Text>
        </View>
      </View>
      <Card style={styles.card}>
        {STEPS.map(({ icon, title, body }, i) => (
          <View
            key={title}
            style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <Bubble size={44}>
              <Icon name={icon} size={20} color="brandInk" />
            </Bubble>
            <View style={styles.words}>
              <Text variant="label">{title}</Text>
              <Text variant="caption" color="textSecondary">
                {body}
              </Text>
            </View>
          </View>
        ))}
      </Card>
      <Button icon="key-outline" label="Connect Bybit" onPress={() => router.push('/bot/connect')} />
    </>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.card, padding: spacing.xl, gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  power: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: hitTarget,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
  },
  parts: { flexDirection: 'row', padding: spacing.xs, borderRadius: radius.card },
  part: {
    flex: 1,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    borderRadius: radius.panel,
  },
  intro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    borderRadius: radius.card,
    padding: spacing.xl,
  },
  face: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: { paddingHorizontal: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  words: { flex: 1, gap: 2 },
});
