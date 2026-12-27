import { DetailScreen } from '@/components/detail-screen';
import { Menu } from '@/components/menu';
import { SwitchRow } from '@/components/switch-row';
import { Text } from '@/components/ui';
import { type Alerts, usePreferences } from '@/store/preferences';

const ROWS: { id: keyof Alerts; title: string; body: string }[] = [
  { id: 'money', title: 'Money in and out', body: 'Each time your balance changes' },
  { id: 'bills', title: 'Bills and savings', body: 'Before an automatic payment' },
  { id: 'news', title: 'Offers and news', body: 'New features and rewards' },
];

export default function NotificationSettingsScreen() {
  const { alerts, setAlert } = usePreferences();
  return (
    <DetailScreen title="Notification settings">
      <Menu>
        {ROWS.map(({ id, title, body }) => (
          <SwitchRow
            key={id}
            title={title}
            body={body}
            value={alerts[id]}
            onChange={(on) => setAlert(id, on)}
          />
        ))}
      </Menu>
      <Text variant="caption" color="textSecondary" center>
        Safety alerts are always on. This demo does not send alerts to your phone yet.
      </Text>
    </DetailScreen>
  );
}
