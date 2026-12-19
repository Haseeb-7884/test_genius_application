import { use } from 'react';
import { useColorScheme } from 'react-native';

import { ThemePrefContext } from '@/components/theme-provider';
import { Colors, type ThemeColors } from '@/constants/theme';

// Two fixed objects (not a new object per call), so screens and memoised parts only re-render
// when the theme really changes.
const LIGHT = { ...Colors.light, dark: false } as const;
const DARK = { ...Colors.dark, dark: true } as const;

/** Light or dark colours: the toggle's choice, or the phone's setting until one is made. */
export function useTheme(): ThemeColors & { dark: boolean } {
  const system = useColorScheme();
  const pref = use(ThemePrefContext);
  const dark = pref === 'system' ? system === 'dark' : pref === 'dark';
  return dark ? DARK : LIGHT;
}
