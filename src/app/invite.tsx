import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CardShine } from '@/components/card-shine';
import { DetailScreen } from '@/components/detail-screen';
import { FormError } from '@/components/form-error';
import { Bubble, Button, Card, Icon, type IconName, LoadError, Message, Skeleton, Text } from '@/components/ui';
import { useCheckout } from '@/hooks/use-order-form';
import { useOnline } from '@/hooks/use-online';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/services/errors';
import { useRewards } from '@/services/queries';
import { REWARD } from '@/services/rewards';
import { type Friend, type Rewards } from '@/services/types';
import { type ColorName, elevation, radius, spacing } from '@/theme';
import { dayLabel } from '@/utils/date';
import { haptics } from '@/utils/haptics';
import { formatNaira } from '@/utils/money';
import { shareText } from '@/utils/share-text';

const EACH = formatNaira(REWARD, { trimZeros: true });

const FRIEND: Record<Friend['status'], { icon: IconName; color: ColorName; label: string }> = {
  joined: { icon: 'time-outline', color: 'warning', label: 'No payment yet' },
  ready: { icon: 'gift-outline', color: 'brandInk', label: `${EACH} ready` },
  paid: { icon: 'checkmark-circle', color: 'success', label: `${EACH} collected` },
};

export default function InviteScreen() {
  const { data, isError, refetch } = useRewards();
  return (
    <DetailScreen title="Invite friends">
      {isError ? (
        <LoadError what="your invites" onRetry={refetch} />
      ) : !data ? (
        <>
          <Skeleton height={230} round={radius.card} />
          <Skeleton height={200} round={radius.card} />
        </>
      ) : (
        <Invites data={data} />
      )}
    </DetailScreen>
  );
}

function Invites({ data }: { data: Rewards }) {
  const { colors } = useTheme();
  const online = useOnline();
  const checkout = useCheckout();
  const [copied, setCopied] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    await Clipboard.setStringAsync(data.code);
    haptics.success();
    setCopied(true);
  };
  const share = async () => {
    setProblem(null);
    try {
      const how = await shareText(
        `Join me on Peak Remit. Use my code ${data.code} when you sign up.`,
      );
      if (how === 'copied') setCopied(true);
    } catch (error) {
      // Closing the share menu in a browser counts as an error. It is not one.
      if (!(error instanceof Error && error.name === 'AbortError')) {
        setProblem('We could not open the share menu. Copy your code instead.');
      }
    }
  };
  const collect = async () => {
    try {
      await checkout({
        title: 'Invite reward',
        detail: 'From inviting friends',
        service: 'invite',
        direction: 'in',
        amount: data.ready,
        fee: 0,
        lines: [
          { label: 'Friends', value: String(data.ready / REWARD) },
          { label: 'For each friend', value: EACH },
        ],
        done: { title: 'Reward collected', body: `${formatNaira(data.ready)} is in your balance.` },
        effect: { kind: 'reward' },
      });
    } catch (error) {
      setProblem(errorMessage(error));
    }
  };

  return (
    <>
      <View style={[styles.hero, elevation.high, { backgroundColor: colors.brand }]}>
        <CardShine />
        <Text color="onBrand" center style={styles.pitch}>
          Get {EACH} for each friend who joins and makes a payment.
        </Text>
        <View accessible accessibilityLabel={`Your code: ${data.code.split('').join(' ')}`}>
          <Text variant="caption" color="onBrand" center>
            Your code
          </Text>
          <Text variant="hero" color="onBrand" center numberOfLines={1} adjustsFontSizeToFit>
            {data.code}
          </Text>
        </View>
      </View>
      <Button icon="share-social-outline" label="Share with friends" onPress={share} />
      <Button
        variant="secondary"
        icon={copied ? 'checkmark' : 'copy-outline'}
        label={copied ? 'Copied' : 'Copy code'}
        onPress={copy}
      />
      <FormError message={problem} />

      <Card style={styles.rewards}>
        <View style={styles.between}>
          <View style={styles.words}>
            <Text variant="caption" color="textSecondary">
              Ready to collect
            </Text>
            <Text variant="title" numeric>
              {formatNaira(data.ready, { trimZeros: true })}
            </Text>
          </View>
          <View style={[styles.words, styles.end]}>
            <Text variant="caption" color="textSecondary">
              Collected
            </Text>
            <Text variant="heading" numeric>
              {formatNaira(data.collected, { trimZeros: true })}
            </Text>
          </View>
        </View>
        {data.ready > 0 ? (
          <Button label="Move to my balance" onPress={collect} disabled={!online} />
        ) : null}
      </Card>

      <Text variant="heading" accessibilityRole="header">
        Your friends
      </Text>
      {data.friends.length === 0 ? (
        <Message
          icon="people-outline"
          title="No friends yet"
          body="Share your code. Friends who join will show here."
        />
      ) : (
        <Card style={styles.friends}>
          {data.friends.map((friend, i) => {
            const look = FRIEND[friend.status];
            return (
              <View
                key={friend.name}
                accessible
                accessibilityLabel={`${friend.name}, joined ${dayLabel(friend.at)}, ${look.label}`}
                style={[
                  styles.friend,
                  i > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
                ]}>
                <Bubble size={44}>
                  <Icon name="person-outline" size={20} color="brandInk" />
                </Bubble>
                <View style={styles.words}>
                  <Text variant="label" numberOfLines={1}>
                    {friend.name}
                  </Text>
                  <View style={styles.status}>
                    <Icon name={look.icon} size={16} color={look.color} />
                    <Text variant="caption" color={look.color}>
                      {look.label}
                    </Text>
                  </View>
                </View>
                <Text variant="caption" color="textSecondary">
                  {dayLabel(friend.at)}
                </Text>
              </View>
            );
          })}
        </Card>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  hero: { padding: spacing.xxl, gap: spacing.xl, borderRadius: radius.card },
  pitch: { alignSelf: 'center', maxWidth: 260 },
  rewards: { padding: spacing.lg, gap: spacing.lg },
  between: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  words: { flex: 1, gap: 2 },
  end: { alignItems: 'flex-end' },
  friends: { paddingHorizontal: spacing.lg },
  friend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  status: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
