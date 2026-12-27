import { router } from 'expo-router';

import { DetailScreen } from '@/components/detail-screen';
import { DisputeRow } from '@/components/dispute-row';
import { Menu, MenuRow } from '@/components/menu';
import { LoadError, Message, Skeleton, Text } from '@/components/ui';
import { useDisputes } from '@/services/queries';
import { radius } from '@/theme';

export default function SupportScreen() {
  const { data, isError, refetch } = useDisputes();
  return (
    <DetailScreen title="Help">
      <Menu>
        <MenuRow
          icon="chatbubble-ellipses-outline"
          title="Chat with us"
          detail="Quick answers, any time"
          onPress={() => router.push('/support/chat')}
        />
        <MenuRow
          icon="flag-outline"
          title="Report a payment"
          detail="Money missing, or a payment you do not know"
          onPress={() => router.push('/support/report')}
        />
      </Menu>
      <Text variant="heading" accessibilityRole="header">
        Your reports
      </Text>
      {isError ? (
        <LoadError what="your reports" onRetry={refetch} />
      ) : !data ? (
        <Skeleton height={150} round={radius.card} />
      ) : data.length === 0 ? (
        <Message
          icon="checkmark-circle-outline"
          title="No reports"
          body="When you report a payment, you can follow it here."
        />
      ) : (
        <Menu>
          {data.map((item) => (
            <DisputeRow key={item.id} item={item} />
          ))}
        </Menu>
      )}
    </DetailScreen>
  );
}
