import { Stack, router } from 'expo-router';
import { Text, View } from 'react-native';
import { Pressable } from '@/components/pressable';

import { Icon } from '@/components/icon';
import { Brand, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Shown for an old or mistyped app link, instead of a technical error page.
export default function NotFound() {
  const t = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: t.background, alignItems: 'center', justifyContent: 'center', padding: Spacing.xxl, gap: Spacing.sm }}>
      <Stack.Screen options={{ headerShown: true, title: '' }} />
      <Icon name="search" size={34} color={t.muted} />
      <Text style={{ color: t.text, fontSize: 19, fontWeight: '800', textAlign: 'center' }}>Page not found</Text>
      <Text style={{ color: t.muted, fontSize: 14, textAlign: 'center' }}>This page may have moved. Let's take you back to practice.</Text>
      <Pressable onPress={() => router.replace('/')} accessibilityRole="button"
        style={{ marginTop: Spacing.md, backgroundColor: Brand.purple, borderRadius: Radius.full, paddingHorizontal: Spacing.xl, height: 44, justifyContent: 'center' }}>
        <Text style={{ color: '#ffffff', fontWeight: '700' }}>Go to Home</Text>
      </Pressable>
    </View>
  );
}
