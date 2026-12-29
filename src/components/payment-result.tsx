import { type Href, router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { Codes } from '@/components/codes';
import { Lines } from '@/components/lines';
import { ResultRing } from '@/components/result-ring';
import { StepScreen } from '@/components/step-screen';
import { Button, Card, LoadError, Skeleton } from '@/components/ui';
import { useTransaction } from '@/services/queries';
import { type PaymentStatus, type Transaction } from '@/services/types';
import { radius, spacing } from '@/theme';
import { haptics } from '@/utils/haptics';
import { formatNaira } from '@/utils/money';

export type ResultWords = Record<PaymentStatus, { title: string; body: string }>;

/** The end of every payment. There is no way back into the steps from here. */
export function PaymentResult({
  words,
  nameLabel,
  onRetry,
  retryHref,
}: {
  words: (transaction: Transaction) => ResultWords;
  /** Label beside the transaction title, such as "To". */
  nameLabel: string;
  /** Makes a new payment with the same details. */
  onRetry: () => void;
  retryHref: Href;
}) {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isError, refetch } = useTransaction(id);

  useEffect(() => {
    if (data?.status === 'successful') haptics.success();
    else if (data) haptics.error();
  }, [data]);

  if (!data) {
    return (
      <StepScreen canGoBack={false} center title={isError ? '' : 'One moment'}>
        {isError ? (
          <LoadError what="the result" onRetry={refetch} />
        ) : (
          <Skeleton height={320} round={radius.card} />
        )}
      </StepScreen>
    );
  }

  const { title, body } = words(data)[data.status];
  const again = data.status === 'failed' || data.status === 'reversed';
  return (
    <StepScreen
      canGoBack={false}
      center
      title={title}
      body={body}
      footer={
        <>
          {again ? (
            <Button
              label="Try again"
              onPress={() => {
                onRetry();
                router.replace(retryHref);
              }}
            />
          ) : data.status === 'successful' ? (
            <Button
              icon="share-outline"
              label="Share receipt"
              onPress={() => router.push(`/receipt/${data.id}`)}
            />
          ) : (
            <Button label="See details" onPress={() => router.push(`/transaction/${data.id}`)} />
          )}
          <Button variant="secondary" label="Back to Home" onPress={() => router.dismissTo('/')} />
        </>
      }>
      <View style={styles.ring}>
        <ResultRing status={data.status} />
      </View>
      {data.codes ? <Codes codes={data.codes} /> : null}
      <Card style={styles.card}>
        <Lines
          items={[
            { label: 'Amount', value: formatNaira(Math.abs(data.amount)) },
            { label: nameLabel, value: data.title },
            ...(data.saved ? [{ label: 'Saved for you', value: formatNaira(data.saved) }] : []),
            { label: 'Reference', value: data.reference },
          ]}
        />
      </Card>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  ring: { alignItems: 'center' },
  card: { paddingHorizontal: spacing.lg },
});
