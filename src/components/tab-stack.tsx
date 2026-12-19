import { Stack } from 'expo-router';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemeToggle } from '@/components/theme-toggle';
import { useTheme } from '@/hooks/use-theme';

/**
 * A native stack inside each tab, so pages opened from a tab (subject, category, About, policies…)
 * keep the bottom tab bar visible. The tab's first screen draws its own gradient header.
 */
export function TabStack({ root }: { root: string }) {
  const t = useTheme();
  return (
    <Stack
      screenOptions={{
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: t.background },
        headerStyle: { backgroundColor: t.headerBar },
        headerTintColor: '#ffffff',
        headerShadowVisible: false,
        headerTitle: '',
        headerBackButtonDisplayMode: 'minimal',
        // Same light/dark switch at the top right of every page.
        headerRight: () => <ThemeToggle inline />,
      }}>
      <Stack.Screen name={root} options={{ headerShown: false }} />
    </Stack>
  );
}

/**
 * Space to leave at the bottom of a tab page so nothing hides behind the tab bar.
 * Android native tabs already lay the page out above the bar; on iOS the bar floats over it (≈ 49 pt).
 */
export function useTabBarSpace() {
  const insets = useSafeAreaInsets();
  return Platform.OS === 'ios' ? insets.bottom + 49 : 0;
}
