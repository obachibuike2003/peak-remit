import { usePreferences } from '@/store/preferences';
import { type Theme, themes } from '@/theme';

/** White and red unless the person turns dark mode on in the app. */
export function useTheme(): Theme {
  return usePreferences((s) => s.darkMode) ? themes.dark : themes.light;
}
