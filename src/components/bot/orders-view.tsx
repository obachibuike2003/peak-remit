import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ChoiceChips } from '@/components/choice-chips';
import { FormError } from '@/components/form-error';
import { Lines } from '@/components/lines';
import { Button, Card, type IconName, Message, Sheet, Text } from '@/components/ui';
import { formatUsdt, trader as service } from '@/services/trader';
import { type BotOrder, type BotOrderStatus, type Trader } from '@/services/types';
import { spacing } from '@/theme';
import { dayStart } from '@/utils/date';
import { formatNaira } from '@/utils/money';

import { OrderCard } from './order-card';
import { StatGrid } from './stat-grid';
import { SwitchRow } from '@/components/switch-row';
import { type Act } from '@/hooks/use-act';

type Group = 'open' | 'failed' | 'awaiting';
const SHOWS: Record<Group, BotOrderStatus[]> = {
  open: ['approval', 'processing'],
  failed: ['failed'],
  awaiting: ['awaiting'],
};
const NAMES: Record<Group, string> = {
  open: 'Open',
  failed: 'Failed',
  awaiting: 'Awaiting',
};
const EMPTY: Record<Group, { icon: IconName; title: string; body: string }> = {
  open: { icon: 'checkmark-outline', title: 'All clear', body: 'New orders will show here.' },
  failed: { icon: 'checkmark-outline', title: 'No failed payments', body: 'Nothing to fix now.' },
  awaiting: {
    icon: 'checkmark-outline',
    title: 'Nothing to wait for',
    body: 'Orders you paid for show here until the seller releases the USDT.',
  },
};

export function OrdersView({
  trader,
  orders,
  act,
}: {
  trader: Trader;
  orders: BotOrder[];
  act: Act;
}) {
  const [view, setView] = useState<Group>(() => {
    const has = (group: Group) => orders.some((o) => SHOWS[group].includes(o.status));
    // Start on what needs the owner.
    return !has('open') && has('failed') ? 'failed' : 'open';
  });
  const [approving, setApproving] = useState<BotOrder | null>(null);
  const [rejecting, setRejecting] = useState<BotOrder | null>(null);
  const [turningOff, setTurningOff] = useState(false);

  const count = (statuses: BotOrderStatus[]) =>
    orders.filter((o) => statuses.includes(o.status)).length;
  const done = orders.filter((o) => o.status === 'completed');
  const ended = done.length + count(['failed', 'cancelled']);
  const today = orders.filter((o) => o.paidAt !== undefined && o.paidAt >= dayStart()).length;
  const waiting = count(['approval']);
  const shown = orders.filter((o) => SHOWS[view].includes(o.status));

  const setApproval = (on: boolean) => {
    if (!on && waiting > 0) return setTurningOff(true);
    act.run('approval', () => service.setApproval(on));
  };

  return (
    <>
      <Card style={styles.pad}>
        <SwitchRow
          title="Approval mode"
          body={
            trader.approval ? 'New orders wait until you approve them' : 'The bot pays by itself'
          }
          value={trader.approval}
          disabled={act.busy !== null}
          onChange={setApproval}
        />
      </Card>

      <StatGrid
        stats={[
          { label: 'Total orders', value: String(orders.length) },
          { label: 'Successful', value: String(done.length), color: 'success' },
          {
            label: 'Success rate',
            value: ended ? `${Math.round((done.length / ended) * 100)}%` : '0%',
            color: 'success',
          },
          { label: 'Paid today', value: String(today) },
        ]}
      />

      <ChoiceChips
        options={(Object.keys(SHOWS) as Group[]).map((value) => {
          const n = count(SHOWS[value]);
          return { value, label: n ? `${NAMES[value]} (${n})` : NAMES[value] };
        })}
        value={view}
        onChange={setView}
      />

      <FormError message={approving || rejecting || turningOff ? null : act.problem} />

      {shown.length === 0 ? (
        <Message {...EMPTY[view]} />
      ) : (
        shown.map((order) => (
          <OrderCard key={order.id} order={order}>
            {order.status === 'approval' || order.status === 'failed' ? (
              <>
                <View style={styles.half}>
                  <Button
                    variant="secondary"
                    label="Don't pay"
                    disabled={act.busy !== null}
                    onPress={() => {
                      act.clear();
                      setRejecting(order);
                    }}
                  />
                </View>
                <View style={styles.half}>
                  <Button
                    label={order.status === 'failed' ? 'Fix & pay' : 'Approve'}
                    disabled={act.busy !== null}
                    onPress={() => {
                      act.clear();
                      if (order.status === 'failed') router.push(`/bot/fix?id=${order.id}`);
                      else setApproving(order);
                    }}
                  />
                </View>
              </>
            ) : null}
          </OrderCard>
        ))
      )}

      <Sheet open={approving !== null} onClose={() => setApproving(null)} title="Approve and pay?">
        {approving ? (
          <>
            <Lines
              items={[
                {
                  label: 'You pay',
                  value: formatNaira(approving.amount),
                  strong: true,
                },
                { label: 'To', value: approving.person.name },
                { label: 'Bank', value: approving.person.bank },
                { label: 'Account', value: approving.person.account },
                { label: 'You get', value: `${formatUsdt(approving.usdt)} USDT` },
              ]}
            />
            <FormError message={act.problem} />
            <Button
              label="Yes, pay now"
              loading={act.busy === 'approve'}
              onPress={async () => {
                if (await act.run('approve', () => service.approve(approving.id))) {
                  setApproving(null);
                  setView('awaiting');
                }
              }}
            />
            <Button variant="secondary" label="Go back" onPress={() => setApproving(null)} />
          </>
        ) : null}
      </Sheet>

      <Sheet
        open={rejecting !== null}
        onClose={() => setRejecting(null)}
        title="Don't pay this order?">
        {rejecting ? (
          <>
            <Text color="textSecondary">
              The bot will not pay {formatNaira(rejecting.amount)} to {rejecting.person.name}. You
              can still handle it yourself on Bybit.
            </Text>
            <FormError message={act.problem} />
            <Button
              label="Yes, do not pay"
              loading={act.busy === 'reject'}
              onPress={async () => {
                if (await act.run('reject', () => service.reject(rejecting.id))) setRejecting(null);
              }}
            />
            <Button variant="secondary" label="Go back" onPress={() => setRejecting(null)} />
          </>
        ) : null}
      </Sheet>

      <Sheet
        open={turningOff}
        onClose={() => setTurningOff(false)}
        title="Turn approval mode off?">
        <Text color="textSecondary">
          The bot will pay by itself again. It will pay the {waiting}{' '}
          {waiting === 1 ? 'order' : 'orders'} waiting now.
        </Text>
        <FormError message={act.problem} />
        <Button
          label="Turn off and pay"
          loading={act.busy === 'approval'}
          onPress={async () => {
            if (await act.run('approval', () => service.setApproval(false))) setTurningOff(false);
          }}
        />
        <Button variant="secondary" label="Keep it on" onPress={() => setTurningOff(false)} />
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: spacing.lg },
  half: { flex: 1 },
});
