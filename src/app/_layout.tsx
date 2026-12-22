import { DarkTheme, DefaultTheme, Stack, ThemeProvider, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { Pressable } from '@/components/pressable';
import { enableFreeze } from 'react-native-screens';

import { LaunchSplash } from '@/components/launch-splash';
import { ThemePrefProvider } from '@/components/theme-provider';
import { useTheme } from '@/hooks/use-theme';
import { Brand } from '@/constants/theme';
import { initTapSound } from '@/lib/tap-sound';

// Battery: screens that are not visible are frozen (they do not re-render in the background).
enableFreeze(true);
// Saved tap-sound choice + one small player, ready before the first press.
initTapSound();

export default function RootLayout() {
  return (
    <ThemePrefProvider>
      <AppShell />
    </ThemePrefProvider>
  );
}

function AppShell() {
  const c = useTheme();
  const base = c.dark ? DarkTheme : DefaultTheme;
  // Same background colour as the screens, so there is never a white flash between them.
  const theme = { ...base, colors: { ...base.colors, background: c.background, card: c.card, primary: Brand.purple } };

  return (
    <ThemeProvider value={theme}>
      <View style={{ flex: 1, backgroundColor: c.background }}>
        {/* Every screen starts with the navy brand header, so light status-bar icons everywhere. */}
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            // Native transitions on the UI thread: iOS-style slide with a soft parallax on both platforms.
            animation: 'ios_from_right',
            contentStyle: { backgroundColor: c.background },
            headerStyle: { backgroundColor: c.headerBar },
            headerTintColor: '#ffffff',
            headerShadowVisible: false,
            headerTitle: '',
            headerBackButtonDisplayMode: 'minimal',
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          {/* The attempt screen is full screen with its own top bar; swiping back is off so a test is not lost by accident. */}
          <Stack.Screen name="quiz" options={{ headerShown: false, gestureEnabled: false, animation: 'fade_from_bottom' }} />
        </Stack>
        <LaunchSplash />
      </View>
    </ThemeProvider>
  );
}

/**
 * If any screen ever crashes, the student sees this calm screen with a Try again button
 * instead of a red error or a closed app.
 */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  const c = useTheme();
  const dark = c.dark;
  return (
    <View style={{ flex: 1, backgroundColor: c.background, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 10 }}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Text style={{ color: c.text, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>Something went wrong</Text>
      <Text style={{ color: c.muted, fontSize: 14, textAlign: 'center', lineHeight: 20 }}>
        Sorry about that. Please try again. If it keeps happening, tell us from More &gt; Contact.
      </Text>
      <Pressable onPress={() => { retry().catch(() => {}); }} accessibilityRole="button"
        style={{ marginTop: 8, backgroundColor: Brand.purple, borderRadius: 999, paddingHorizontal: 24, height: 44, justifyContent: 'center' }}>
        <Text style={{ color: '#ffffff', fontWeight: '700', fontSize: 15 }}>Try again</Text>
      </Pressable>
    </View>
  );
}
