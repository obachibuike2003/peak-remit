import { Tabs } from 'expo-router';

import { FloatingTabBar } from '@/components/floating-tab-bar';
import { useSession } from '@/store/session';

export default function TabsLayout() {
  const business = useSession((s) => s.accountKind === 'business');
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <FloatingTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="payments" options={{ title: 'Payments' }} />
      <Tabs.Screen name="cards" options={{ title: 'Cards' }} />
      {/* On business the bar hides Ajo, but its icon in Services still opens it. */}
      <Tabs.Screen name="ajo" options={{ title: 'Ajo' }} />
      <Tabs.Protected guard={business}>
        <Tabs.Screen name="bot" options={{ title: 'Bot' }} />
      </Tabs.Protected>
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
