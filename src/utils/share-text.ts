import * as Clipboard from 'expo-clipboard';
import { Platform, Share } from 'react-native';

/** Opens the share menu. A browser without one copies the words instead. */
export async function shareText(message: string): Promise<'shared' | 'copied'> {
  if (Platform.OS === 'web' && !('share' in navigator)) {
    await Clipboard.setStringAsync(message);
    return 'copied';
  }
  await Share.share({ message });
  return 'shared';
}
