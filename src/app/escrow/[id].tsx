import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ChoiceChips } from '@/components/choice-chips';
import { DemoNote } from '@/components/demo-note';
import { DetailScreen } from '@/components/detail-screen';
import { EscrowPill } from '@/components/escrow-row';
import { FormError } from '@/components/form-error';
import { Lines } from '@/components/lines';
import { PinSheet } from '@/components/pin-sheet';
import { Timeline, type TimelineStep } from '@/components/timeline';
import { Button, Card, LoadError, Sheet, Skeleton, Text } from '@/components/ui';
import { useAct } from '@/hooks/use-act';
import { escrow, isHeld } from '@/services/escrow';
import { useEscrow } from '@/services/queries';
import { type Escrow } from '@/services/types';
import { radius, spacing } from '@/theme';
import { dateLabel, daysUntil } from '@/utils/date';
import { formatNaira } from '@/utils/money';

const REASONS = [
  'The goods did not come',
  'Wrong or damaged goods',
  'Something is missing',
].map((reason) => ({ value: reason, label: reason }));

function stepsOf({ status, times, vendor, deliverBy, reason }: Escrow): TimelineStep[] {
  const late = daysUntil(deliverBy) < 0;
  const paid = { title: 'You paid. We are holding the money', at: times.paid };
  const sent = {
    title: `${vendor.name} sent the goods`,
    at: times.sent,
    next: `Should come by ${dateLabel(deliverBy)}${late ? '. This is late' : ''}`,
  };
  const problem = { title: 'You told us about a problem', at: times.problem, note: reason };
  const back = { title: 'Your money came back', at: times.refunded, next: 'If we agree with you' };
  const done = {
    title: `You got the goods and ${vendor.name} was paid`,
    at: times.released,
    next: 'After you say the goods came',
  };
  return [
    paid,
    ...(times.sent || (!times.released && !times.refunded) ? [sent] : []),
    ...(times.problem ? [problem] : []),
    status === 'refunded' || status === 'problem' ? back : done,
  ];
}

export default function EscrowOrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isError, refetch } = useEscrow(id);
  const act = useAct();
  const [open, setOpen] = useState<'pay' | 'cancel' | 'problem' | null>(null);
  const [reason, setReason] = useState('');
  const close = () => {
    act.clear();
    setOpen(null);
  };

  const run = async (name: string, work: () => Promise<unknown>) => {
    if (await act.run(name, work)) setOpen(null);
  };

  if (!data) {
    return (
      <DetailScreen title="Your order">
        {isError ? (
          <LoadError what="this order" onRetry={refetch} />
        ) : (
          <Skeleton height={360} round={radius.card} />
        )}
      </DetailScreen>
    );
  }

  const { status, vendor, item } = data;
  const amount = formatNaira(data.amount);
  return (
    <DetailScreen title="Your order">
      <View style={styles.top}>
        <Text center>{item}</Text>
        <Text variant="hero" numeric numberOfLines={1} adjustsFontSizeToFit>
          {amount}
        </Text>
        <View>
          <EscrowPill status={status} />
        </View>
      </View>

      <Card style={styles.steps}>
        <Timeline steps={stepsOf(data)} />
      </Card>

      <Card style={styles.lines}>
        <Lines
          items={[
            { label: 'Vendor', value: vendor.name },
            { label: 'Vendor account', value: `${vendor.bank}, ${vendor.account}` },
            { label: 'Should come by', value: dateLabel(data.deliverBy) },
          ]}
        />
      </Card>

      {open ? null : <FormError message={act.problem} />}
      {isHeld(data) ? (
        <Button
          icon="checkmark-circle-outline"
          label={status === 'problem' ? 'It is solved, pay the vendor' : 'I got my goods'}
          onPress={() => setOpen('pay')}
        />
      ) : null}
      {status === 'paid' ? (
        <>
          <Button
            variant="secondary"
            label="Cancel and get my money back"
            onPress={() => setOpen('cancel')}
          />
          <DemoNote
            text={act.busy === 'send' ? 'Sending...' : 'Demo: act out the vendor sending the goods.'}
            action={{ label: 'Send goods', onPress: () => run('send', () => escrow.vendorSends(id)) }}
          />
        </>
      ) : null}
      {status === 'sent' ? (
        <Button
          variant="secondary"
          icon="alert-circle-outline"
          label="There is a problem"
          onPress={() => setOpen('problem')}
        />
      ) : null}
      {status === 'problem' ? (
        <>
          <Text color="textSecondary" center>
            The vendor cannot get the money while we check. This usually takes 2 days.
          </Text>
          <DemoNote
            text={act.busy === 'team' ? 'Checking...' : 'Demo: act out our team agreeing with you.'}
            action={{ label: 'Refund me', onPress: () => run('team', () => escrow.teamRefunds(id)) }}
          />
        </>
      ) : null}

      <PinSheet
        open={open === 'pay'}
        onClose={close}
        body={`This pays ${amount} to ${vendor.name} now. Check your goods first. You cannot take it back.`}
        work={() => escrow.release(id)}
      />
      <Sheet open={open === 'cancel'} onClose={close} title="Cancel this order?">
        <Text color="textSecondary">
          {vendor.name} has not sent the goods. {amount} will go back to your account.
        </Text>
        <FormError message={act.problem} />
        <Button
          label="Yes, cancel it"
          loading={act.busy === 'cancel'}
          onPress={() => run('cancel', () => escrow.cancel(id))}
        />
        <Button variant="secondary" label="Keep the order" onPress={close} />
      </Sheet>
      <Sheet open={open === 'problem'} onClose={close} title="What went wrong?">
        <ChoiceChips options={REASONS} value={reason} onChange={setReason} />
        <Text color="textSecondary">
          We keep holding the money until we have checked with you and the vendor.
        </Text>
        <FormError message={act.problem} />
        <Button
          label="Tell Peak Remit"
          disabled={!reason}
          loading={act.busy === 'problem'}
          onPress={() => run('problem', () => escrow.report(id, reason))}
        />
      </Sheet>
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  steps: { padding: spacing.lg },
  lines: { paddingHorizontal: spacing.lg },
});
