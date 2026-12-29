import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DemoNote } from '@/components/demo-note';
import { DetailScreen } from '@/components/detail-screen';
import { EscrowPill } from '@/components/escrow-row';
import { FormError } from '@/components/form-error';
import { Lines } from '@/components/lines';
import { Timeline, type TimelineStep } from '@/components/timeline';
import { Button, Card, LoadError, Sheet, Skeleton, Text } from '@/components/ui';
import { useAct } from '@/hooks/use-act';
import { useSale } from '@/services/queries';
import { sales } from '@/services/sales';
import { type Sale } from '@/services/types';
import { radius, spacing } from '@/theme';
import { dateLabel, daysUntil } from '@/utils/date';
import { formatNaira } from '@/utils/money';

function stepsOf({ status, times, buyer, deliverBy, reason }: Sale): TimelineStep[] {
  const late = daysUntil(deliverBy) < 0;
  const paid = { title: `${buyer} paid. We are holding the money`, at: times.paid };
  const sent = {
    title: 'You sent the goods',
    at: times.sent,
    next: `Deliver by ${dateLabel(deliverBy)}${late ? '. This is late' : ''}`,
  };
  const problem = { title: 'The buyer told us about a problem', at: times.problem, note: reason };
  const back = { title: 'The buyer got the money back', at: times.refunded };
  const done = {
    title: 'You were paid',
    at: times.released,
    next: 'After the buyer says the goods came',
  };
  return [
    paid,
    ...(times.sent || status !== 'refunded' ? [sent] : []),
    ...(times.problem ? [problem] : []),
    status === 'refunded' ? back : done,
  ];
}

export default function SaleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isError, refetch } = useSale(id);
  const act = useAct();
  const [open, setOpen] = useState<'send' | 'back' | null>(null);
  const close = () => {
    act.clear();
    setOpen(null);
  };
  const run = async (name: string, work: () => Promise<unknown>) => {
    if (await act.run(name, work)) setOpen(null);
  };

  if (!data) {
    return (
      <DetailScreen title="Buyer's order">
        {isError ? (
          <LoadError what="this order" onRetry={refetch} />
        ) : (
          <Skeleton height={360} round={radius.card} />
        )}
      </DetailScreen>
    );
  }

  const { status, buyer, item } = data;
  const amount = formatNaira(data.amount);
  return (
    <DetailScreen title="Buyer's order">
      <View style={styles.top}>
        <Text center>{item}</Text>
        <Text variant="hero" numeric numberOfLines={1} adjustsFontSizeToFit>
          {amount}
        </Text>
        <View>
          <EscrowPill status={status} seller />
        </View>
      </View>

      <Card style={styles.steps}>
        <Timeline steps={stepsOf(data)} />
      </Card>

      <Card style={styles.lines}>
        <Lines
          items={[
            { label: 'Buyer', value: buyer },
            { label: 'Deliver to', value: data.address },
            { label: 'Deliver by', value: dateLabel(data.deliverBy) },
            { label: 'Fee', value: 'Free' },
          ]}
        />
      </Card>

      {open ? null : <FormError message={act.problem} />}
      {status === 'paid' ? (
        <>
          <Button icon="bicycle-outline" label="I sent the goods" onPress={() => setOpen('send')} />
          <Button
            variant="secondary"
            label="I cannot send this"
            onPress={() => setOpen('back')}
          />
        </>
      ) : null}
      {status === 'problem' ? (
        <>
          <Text color="textSecondary" center>
            Talk to the buyer. You are paid if they say it is solved, or you can give the money back.
          </Text>
          <Button
            variant="secondary"
            label="Give the buyer the money back"
            onPress={() => setOpen('back')}
          />
        </>
      ) : null}
      {status === 'sent' || status === 'problem' ? (
        <DemoNote
          text={act.busy === 'confirm' ? 'Paying you...' : 'Demo: act out the buyer saying yes.'}
          action={{ label: 'Buyer says yes', onPress: () => run('confirm', () => sales.buyerConfirms(id)) }}
        />
      ) : null}

      <Sheet open={open === 'send'} onClose={close} title="Have you sent the goods?">
        <Text color="textSecondary">
          We will tell {buyer} that {item} is on the way. You are paid when they say it came.
        </Text>
        <FormError message={act.problem} />
        <Button
          label="Yes, I sent them"
          loading={act.busy === 'send'}
          onPress={() => run('send', () => sales.send(id))}
        />
        <Button variant="secondary" label="Not yet" onPress={close} />
      </Sheet>
      <Sheet open={open === 'back'} onClose={close} title="Give the money back?">
        <Text color="textSecondary">
          {amount} will go back to {buyer} and this order will end. You cannot undo this.
        </Text>
        <FormError message={act.problem} />
        <Button
          label="Yes, give it back"
          loading={act.busy === 'back'}
          onPress={() => run('back', () => sales.giveBack(id))}
        />
        <Button variant="secondary" label="Keep the order" onPress={close} />
      </Sheet>
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  steps: { padding: spacing.lg },
  lines: { paddingHorizontal: spacing.lg },
});
