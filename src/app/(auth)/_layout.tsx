import { Stack } from 'expo-router';

import { useSession } from '@/store/session';

export const unstable_settings = { anchor: 'welcome' };

/** Sign up and log in. Only reachable while signed out; the later steps need a checked code. */
export default function AuthLayout() {
  const codeChecked = useSession((s) => s.codeChecked);
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="welcome" options={{ title: 'Welcome', animation: 'fade' }} />
      <Stack.Screen name="sign-in" options={{ title: 'Log in' }} />
      <Stack.Screen name="phone" options={{ title: 'Phone number' }} />
      <Stack.Screen name="code" options={{ title: 'Enter code' }} />
      <Stack.Screen name="forgot-passcode" options={{ title: 'Forgot passcode' }} />
      <Stack.Protected guard={codeChecked}>
        <Stack.Screen name="identity" options={{ title: 'BVN and NIN' }} />
        <Stack.Screen name="selfie" options={{ title: 'Selfie check' }} />
        <Stack.Screen name="passcode" options={{ title: 'Create passcode' }} />
        <Stack.Screen name="pin" options={{ title: 'Create PIN' }} />
        <Stack.Screen name="success" options={{ title: 'All done', gestureEnabled: false }} />
      </Stack.Protected>
    </Stack>
  );
}
