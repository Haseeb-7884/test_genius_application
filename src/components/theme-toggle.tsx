import { use } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { Pressable } from '@/components/pressable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { ThemeTargetContext } from '@/components/theme-provider';
import { Spacing, HeaderTopGap } from '@/constants/theme';
import { setTheme } from '@/lib/theme-pref';

/**
 * Light / dark switch. Every screen shows it in the same place: the top-right corner of the header.
 * `inline` is for native top bars (About, Contact, policies), where the bar positions it.
 * The icon follows the tapped choice immediately, even while the app is still re-colouring.
 */
export function ThemeToggle({ inline = false }: { inline?: boolean }) {
  const insets = useSafeAreaInsets();
  const system = useColorScheme();
  const target = use(ThemeTargetContext);
  const dark = target === 'system' ? system === 'dark' : target === 'dark';
  return (
    <Pressable
      onPress={() => setTheme(dark ? 'light' : 'dark')}
      hitSlop={10}
      accessibilityRole="switch"
      accessibilityState={{ checked: dark }}
      accessibilityLabel={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      style={({ pressed }) => [styles.btn, inline ? styles.inline : { position: 'absolute', top: insets.top + HeaderTopGap, right: Spacing.lg + insets.right }, pressed && { opacity: 0.7 }]}>
      <Icon name={dark ? 'sun' : 'darkMode'} size={inline ? 18 : 20} color={dark ? '#fde68a' : '#ffffff'} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center', zIndex: 5 },
  inline: { width: 36, height: 36, borderRadius: 18 },
});
