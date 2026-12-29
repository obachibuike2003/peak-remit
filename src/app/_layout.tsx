import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/use-theme';
import { useSession } from '@/store/session';

// The phone's splash stays up until the fonts are ready, so words never change shape.
SplashScreen.preventAutoHideAsync().catch(() => undefined);

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

/** The app always starts signed out, so it starts here. */
export const unstable_settings = { anchor: '(auth)' };

export default function RootLayout() {
  const { dark, colors } = useTheme();
  const signedIn = useSession((s) => s.signedIn);
  const business = useSession((s) => s.accountKind === 'business');
  const [loaded, problem] = useFonts({
    Outfit_600SemiBold: require('@/assets/fonts/Outfit_600SemiBold.ttf'),
    Outfit_700Bold: require('@/assets/fonts/Outfit_700Bold.ttf'),
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
  });
  // If a font fails, the app still opens with the phone's own font.
  const ready = loaded || problem !== null;

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => undefined);
  }, [colors.background]);

  const base = dark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: { ...base.colors, primary: colors.brand, background: colors.background },
  };
  if (!ready) return null;
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={navTheme}>
          <StatusBar style={dark ? 'light' : 'dark'} />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Protected guard={signedIn}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="goal/[id]" options={{ title: 'Goal details' }} />
              <Stack.Screen name="transactions" options={{ title: 'Transactions' }} />
              <Stack.Screen name="transaction/[id]" options={{ title: 'Transaction details' }} />
              <Stack.Screen name="receipt/[id]" options={{ title: 'Receipt' }} />
              <Stack.Screen name="statement" options={{ title: 'Statement' }} />
              <Stack.Screen name="send/index" options={{ title: 'Send money' }} />
              <Stack.Screen name="send/amount" options={{ title: 'Amount' }} />
              <Stack.Screen name="send/review" options={{ title: 'Check before you send' }} />
              <Stack.Screen name="send/pin" options={{ title: 'Enter your PIN' }} />
              <Stack.Screen
                name="send/result"
                options={{ title: 'Payment result', gestureEnabled: false }}
              />
              <Stack.Screen name="savings" options={{ title: 'Savings' }} />
              <Stack.Screen name="spend-save/index" options={{ title: 'Spend and save' }} />
              <Stack.Screen name="spend-save/out" options={{ title: 'Take money out' }} />
              <Stack.Screen name="autopay/index" options={{ title: 'Auto pay' }} />
              <Stack.Screen name="autopay/send" options={{ title: 'Send money again and again' }} />
              <Stack.Screen name="autopay/[id]" options={{ title: 'Auto payment' }} />
              <Stack.Protected guard={business}>
                <Stack.Screen name="bot/connect" options={{ title: 'Connect Bybit' }} />
                <Stack.Screen name="bot/pin" options={{ title: 'Enter your PIN' }} />
                <Stack.Screen name="bot/fix" options={{ title: 'Fix and pay' }} />
                <Stack.Screen name="account/business" options={{ title: 'Business details' }} />
                <Stack.Screen name="sales/index" options={{ title: 'Orders to deliver' }} />
                <Stack.Screen name="sales/[id]" options={{ title: "Buyer's order" }} />
                <Stack.Screen name="bot/pay" options={{ title: 'Enter your PIN' }} />
              </Stack.Protected>
              <Stack.Screen name="goal/new" options={{ title: 'New goal' }} />
              <Stack.Screen name="goal/move" options={{ title: 'Move goal money' }} />
              <Stack.Screen name="goal/auto" options={{ title: 'Automatic saving' }} />
              <Stack.Screen name="locked/index" options={{ title: 'Locked savings' }} />
              <Stack.Screen name="locked/new" options={{ title: 'Lock money' }} />
              <Stack.Screen name="escrow/index" options={{ title: 'Pay on delivery' }} />
              <Stack.Screen name="escrow/new" options={{ title: 'Pay a vendor' }} />
              <Stack.Screen name="escrow/[id]" options={{ title: 'Your order' }} />
              <Stack.Screen name="budget" options={{ title: 'Budget' }} />
              <Stack.Screen name="ajo/[id]" options={{ title: 'Ajo circle' }} />
              <Stack.Screen name="ajo/join/[id]" options={{ title: 'Join a circle' }} />
              <Stack.Screen name="ajo/verify" options={{ title: 'Check your ID' }} />
              <Stack.Screen name="ajo/new" options={{ title: 'Start a circle' }} />
              <Stack.Screen name="stocks/index" options={{ title: 'Stocks' }} />
              <Stack.Screen name="stocks/[ticker]" options={{ title: 'Stock' }} />
              <Stack.Screen name="stocks/trade" options={{ title: 'Buy or sell shares' }} />
              <Stack.Screen name="pay/airtime" options={{ title: 'Buy airtime' }} />
              <Stack.Screen name="pay/data" options={{ title: 'Buy data' }} />
              <Stack.Screen name="pay/electricity" options={{ title: 'Electricity' }} />
              <Stack.Screen name="pay/tv" options={{ title: 'Cable TV' }} />
              <Stack.Screen name="pay/betting" options={{ title: 'Betting' }} />
              <Stack.Screen name="pay/education" options={{ title: 'Exam tokens' }} />
              <Stack.Screen name="pay/flights" options={{ title: 'Book a flight' }} />
              <Stack.Screen name="pay/international" options={{ title: 'Send abroad' }} />
              <Stack.Screen name="pay/review" options={{ title: 'Check before you pay' }} />
              <Stack.Screen name="pay/pin" options={{ title: 'Enter your PIN' }} />
              <Stack.Screen
                name="pay/result"
                options={{ title: 'Payment result', gestureEnabled: false }}
              />
              <Stack.Screen name="card/[id]" options={{ title: 'Card' }} />
              <Stack.Screen name="card/new" options={{ title: 'Get a card' }} />
              <Stack.Screen name="card/limit" options={{ title: 'Card limit' }} />
              <Stack.Screen name="card/replace" options={{ title: 'Replace card' }} />
              <Stack.Screen name="support/index" options={{ title: 'Help' }} />
              <Stack.Screen name="support/chat" options={{ title: 'Chat' }} />
              <Stack.Screen name="support/report" options={{ title: 'Report a payment' }} />
              <Stack.Screen name="support/dispute/[id]" options={{ title: 'Your report' }} />
              <Stack.Screen name="invite" options={{ title: 'Invite friends' }} />
              <Stack.Screen name="account/tier" options={{ title: 'Account level' }} />
              <Stack.Screen name="account/security" options={{ title: 'Security' }} />
              <Stack.Screen name="account/change-code" options={{ title: 'Change code' }} />
              <Stack.Screen name="notifications/index" options={{ title: 'Notifications' }} />
              <Stack.Screen name="notifications/settings" options={{ title: 'Notification settings' }} />
              <Stack.Screen name="services" options={{ title: 'All services' }} />
              <Stack.Screen name="customize" options={{ title: 'Customise Home' }} />
            </Stack.Protected>
            <Stack.Protected guard={!signedIn}>
              <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
            </Stack.Protected>
          </Stack>
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
