import { type Href, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { DetailScreen } from '@/components/detail-screen';
import { FormError } from '@/components/form-error';
import { Menu, MenuRow } from '@/components/menu';
import { type IconName, LoadError, Message, Skeleton } from '@/components/ui';
import { SectionHeading } from '@/components/section-heading';
import { useAct } from '@/hooks/use-act';
import { useTheme } from '@/hooks/use-theme';
import { profile } from '@/services/profile';
import { useNotices } from '@/services/queries';
import { type Notice } from '@/services/types';
import { radius } from '@/theme';
import { ago } from '@/utils/date';

const KIND: Record<Notice['kind'], { icon: IconName; href: Href }> = {
  escrow: { icon: 'cube-outline', href: '/escrow' },
  business: { icon: 'briefcase-outline', href: '/account/business' },
  ajo: { icon: 'people-outline', href: '/ajo' },
  sale: { icon: 'cube-outline', href: '/sales' },
  money: { icon: 'arrow-down-outline', href: '/transactions' },
  card: { icon: 'card-outline', href: '/cards' },
  help: { icon: 'flag-outline', href: '/support' },
  reward: { icon: 'gift-outline', href: '/invite' },
  safety: { icon: 'shield-checkmark-outline', href: '/account/security' },
};

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const { data, isError, refetch } = useNotices();
  const act = useAct();
  const unread = data?.filter((n) => !n.read).length ?? 0;
  return (
    <DetailScreen title="Notifications">
      {isError ? (
        <LoadError what="your notifications" onRetry={refetch} />
      ) : !data ? (
        <Skeleton height={320} round={radius.card} />
      ) : data.length === 0 ? (
        <Message
          icon="notifications-outline"
          title="Nothing new"
          body="News about your money will show here."
        />
      ) : (
        <>
          {unread ? (
            <SectionHeading
              title={`${unread} new`}
              action="Mark all as read"
              actionLabel="Mark all as read"
              onPress={() => act.run('read', profile.readNotices)}
            />
          ) : null}
          <FormError message={act.problem} />
          <Menu>
            {data.map((notice) => (
              <MenuRow
                key={notice.id}
                icon={KIND[notice.kind].icon}
                title={notice.title}
                label={`${notice.read ? '' : 'New: '}${notice.title}. ${notice.body} ${ago(notice.at)}`}
                detail={`${notice.body}\n${ago(notice.at)}`}
                side={
                  notice.read ? undefined : (
                    <View style={[styles.dot, { backgroundColor: colors.brand }]} />
                  )
                }
                onPress={() => router.push(KIND[notice.kind].href)}
              />
            ))}
          </Menu>
        </>
      )}
      <Menu>
        <MenuRow
          icon="options-outline"
          title="Notification settings"
          onPress={() => router.push('/notifications/settings')}
        />
      </Menu>
    </DetailScreen>
  );
}

const styles = StyleSheet.create({ dot: { width: 10, height: 10, borderRadius: radius.pill } });
