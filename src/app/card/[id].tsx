import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BankCardView } from '@/components/bank-card-view';
import { DetailScreen } from '@/components/detail-screen';
import { FormError } from '@/components/form-error';
import { Lines } from '@/components/lines';
import { Menu, MenuRow } from '@/components/menu';
import { PinSheet } from '@/components/pin-sheet';
import { SwitchRow } from '@/components/switch-row';
import { Button, Card, LoadError, ProgressBar, Skeleton, Text } from '@/components/ui';
import { useAct } from '@/hooks/use-act';
import { cards } from '@/services/cards';
import { useCard } from '@/services/queries';
import { type CardSetting } from '@/services/types';
import { radius, spacing } from '@/theme';
import { dateLabel } from '@/utils/date';
import { formatNaira } from '@/utils/money';

const SETTINGS: { id: CardSetting; title: string; body: string }[] = [
  { id: 'online', title: 'Online payments', body: 'Websites and apps' },
  { id: 'abroad', title: 'Payments abroad', body: 'Shops outside Nigeria' },
  { id: 'atm', title: 'ATM withdrawals', body: 'Take out cash' },
];

const ASK = {
  details: 'To show your card details.',
  unfreeze: 'To unfreeze this card.',
  activate: 'To start using this card.',
};

export default function CardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: card, isError, refetch } = useCard(id);
  const act = useAct();
  const [asking, setAsking] = useState<keyof typeof ASK>('details');
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState<{ number: string; code: string } | null>(null);

  // Card details hide themselves, in case the phone is left on a table.
  useEffect(() => {
    if (!details) return;
    const timer = setTimeout(() => setDetails(null), 30_000);
    return () => clearTimeout(timer);
  }, [details]);

  const ask = (what: keyof typeof ASK) => {
    act.clear();
    setAsking(what);
    setOpen(true);
  };
  const work = async () => {
    if (asking === 'details') setDetails(await cards.getDetails(id));
    else if (asking === 'unfreeze') await cards.setFrozen(id, false);
    else await cards.activate(id);
  };
  const freeze = () => {
    setDetails(null);
    act.run('freeze', () => cards.setFrozen(id, true));
  };

  return (
    <DetailScreen title={card?.name ?? 'Card'}>
      {isError ? (
        <LoadError what="this card" onRetry={refetch} />
      ) : !card ? (
        <>
          <Skeleton height={196} round={radius.card} />
          <Skeleton height={240} round={radius.card} />
        </>
      ) : (
        <>
          <BankCardView card={card} number={details?.number} />
          {details ? (
            <Card style={styles.pad}>
              <Lines
                items={[
                  { label: 'Security code', value: details.code },
                  { label: 'Name on card', value: 'Adaeze Okonkwo' },
                ]}
              />
              <Text variant="caption" color="textSecondary" style={styles.note}>
                Demo numbers. They cannot pay for anything.
              </Text>
            </Card>
          ) : null}

          {card.status === 'coming' ? (
            <>
              <Text color="textSecondary" center>
                It should arrive by {dateLabel(card.arrives ?? 0)}. Tap the button when you have it.
              </Text>
              <Button
                icon="checkmark-circle-outline"
                label="I have my card"
                onPress={() => ask('activate')}
              />
            </>
          ) : (
            <View style={styles.actions}>
              {card.status === 'frozen' ? (
                <Button icon="lock-open-outline" label="Unfreeze card" onPress={() => ask('unfreeze')} />
              ) : (
                <>
                  <Button
                    icon={details ? 'eye-off-outline' : 'eye-outline'}
                    label={details ? 'Hide details' : 'Show details'}
                    onPress={() => (details ? setDetails(null) : ask('details'))}
                  />
                  <Button
                    variant="secondary"
                    icon="snow-outline"
                    label="Freeze card"
                    loading={act.busy === 'freeze'}
                    onPress={freeze}
                  />
                </>
              )}
            </View>
          )}
          <FormError message={act.problem} />

          {card.status === 'frozen' ? (
            <Text color="textSecondary" center>
              This card is frozen. Every payment on it will be refused.
            </Text>
          ) : null}

          {card.status === 'active' ? (
            <>
              <Card style={[styles.pad, styles.spent]}>
                <View style={styles.between}>
                  <Text variant="label">Spent today</Text>
                  <Text variant="label" color="textSecondary" numeric>
                    {formatNaira(card.spentToday, { trimZeros: true })} of{' '}
                    {formatNaira(card.dayLimit, { trimZeros: true })}
                  </Text>
                </View>
                <ProgressBar
                  label="Spent today"
                  percent={(card.spentToday / card.dayLimit) * 100}
                />
              </Card>
              <Menu>
                {SETTINGS.filter((s) => s.id !== 'atm' || card.kind === 'physical').map((s) => (
                  <SwitchRow
                    key={s.id}
                    title={s.title}
                    body={s.body}
                    value={card[s.id]}
                    disabled={act.busy !== null}
                    onChange={(on) => act.run(s.id, () => cards.setSetting(id, s.id, on))}
                  />
                ))}
              </Menu>
            </>
          ) : null}

          <Menu>
            {card.status === 'active' ? (
              <MenuRow
                icon="speedometer-outline"
                title="Daily limit"
                side={formatNaira(card.dayLimit, { trimZeros: true })}
                onPress={() => router.push(`/card/limit?id=${id}`)}
              />
            ) : null}
            <MenuRow
              icon="refresh-outline"
              title="Replace card"
              detail="Lost, stolen or damaged"
              onPress={() => router.push(`/card/replace?id=${id}`)}
            />
          </Menu>
        </>
      )}
      <PinSheet open={open} onClose={() => setOpen(false)} body={ASK[asking]} work={work} />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: spacing.lg },
  note: { paddingBottom: spacing.md },
  actions: { gap: spacing.md },
  spent: { paddingVertical: spacing.lg, gap: spacing.md },
  between: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    columnGap: spacing.md,
  },
});
