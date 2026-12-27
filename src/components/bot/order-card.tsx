import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Art } from '@/components/art';
import { Card, Icon, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { type BotOrder } from '@/services/types';
import { formatUsdt } from '@/services/trader';
import { hitTarget, spacing } from '@/theme';
import { ago } from '@/utils/date';
import { haptics } from '@/utils/haptics';
import { formatNaira } from '@/utils/money';

import { OrderPill } from './status';

const BYBIT: Partial<Record<BotOrder['status'], string>> = {
  approval: 'On Bybit: waiting for your payment',
  processing: 'On Bybit: waiting for your payment',
  awaiting: 'On Bybit: marked as paid',
  failed: 'On Bybit: waiting for your payment',
};

/** A P2P order that still needs something, with its buttons as children. */
export function OrderCard({ order, children }: { order: BotOrder; children?: React.ReactNode }) {
  const { colors } = useTheme();
  const { person, reason, status } = order;
  const problem = status === 'failed';
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <Art name="usdt" />
        <View style={styles.words}>
          <Text variant="label" numeric>
            Buy {formatUsdt(order.usdt)} USDT
          </Text>
          <Text variant="caption" color="textSecondary">
            {ago(order.at)}
          </Text>
        </View>
        <OrderPill status={status} />
      </View>

      <View style={[styles.pay, { borderColor: colors.border }]}>
        <Text variant="title" numeric>
          {formatNaira(order.amount)}
        </Text>
        <Text variant="label">{person.name}</Text>
        <Text variant="caption" color="textSecondary" numeric>
          {person.bank}, {person.account}
        </Text>
      </View>

      {reason ? (
        <View style={styles.reason}>
          <Icon
            name={problem ? 'alert-circle' : 'information-circle'}
            size={18}
            color={problem ? 'danger' : 'warning'}
          />
          <Text variant="label" color={problem ? 'danger' : 'warning'} style={styles.words}>
            {reason}
          </Text>
        </View>
      ) : null}
      <View style={styles.row}>
        <Text variant="caption" color="textSecondary" style={styles.words}>
          {BYBIT[status]}
        </Text>
        <CopyId id={order.id} />
      </View>
      {children ? <View style={styles.buttons}>{children}</View> : null}
    </Card>
  );
}

function CopyId({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    if (await Clipboard.setStringAsync(id)) {
      haptics.success();
      setCopied(true);
    }
  };
  return (
    <PressableScale accessibilityLabel="Copy order number" onPress={copy} style={styles.copy}>
      <Text variant="caption" color="brandInk" numeric chrome>
        {copied ? 'Copied' : `...${id.slice(-6)}`}
      </Text>
      <Icon name={copied ? 'checkmark' : 'copy-outline'} size={16} color="brandInk" />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  words: { flex: 1, gap: 2 },
  pay: { borderTopWidth: 1, paddingTop: spacing.md, gap: 2 },
  reason: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  copy: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minHeight: hitTarget },
  buttons: { flexDirection: 'row', gap: spacing.md },
});
