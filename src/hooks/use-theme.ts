import { useColorScheme } from 'react-native';

import { Colors, type ThemeColors } from '@/constants/theme';

/** Light or dark colours, following the phone's setting (same as the website). */
export function useTheme(): ThemeColors & { dark: boolean } {
  const dark = useColorScheme() === 'dark';
  return { ...(dark ? Colors.dark : Colors.light), dark };
}
