import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

// Keep the native splash (logo on navy) up until this branded animation is on screen, so there is
// no flash between them. In a real build the phone shows the native splash first; in Expo Go this
// overlay is what shows the logo on launch.
SplashScreen.preventAutoHideAsync().catch(() => {});

/**
 * Launch screen: the TestGenius logo grows in, the name fades up, then everything fades away
 * (about 1.2 s in total). Native-driver animations only: smooth and no extra library.
 */
export function LaunchSplash() {
  const t = useTheme();
  const [done, setDone] = useState(false);
  const logo = useRef(new Animated.Value(0)).current;
  const text = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
    Animated.sequence([
      Animated.spring(logo, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }),
      Animated.timing(text, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.delay(450),
      Animated.timing(fade, { toValue: 0, duration: 280, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]).start(() => setDone(true));
  }, [logo, text, fade]);

  if (done) return null;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.wrap, { backgroundImage: t.hero, backgroundColor: t.heroBg, opacity: fade }]} pointerEvents="none">
      <Animated.View style={{ transform: [{ scale: logo.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }], opacity: logo }}>
        <Image source={require('@/assets/images/logo.png')} style={styles.logo} contentFit="contain" />
      </Animated.View>
      <Animated.View style={{ alignItems: 'center', opacity: text, transform: [{ translateY: text.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>
        <Text style={styles.name}>TestGenius</Text>
        <Text style={styles.tag} maxFontSizeMultiplier={1.2}>Pakistan's Free MCQ Practice Platform</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { zIndex: 999, alignItems: 'center', justifyContent: 'center', gap: 18 },
  logo: { width: 96, height: 96 },
  name: { color: '#ffffff', fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  tag: { color: '#ddd6fe', fontSize: 14.5, fontWeight: '600', letterSpacing: 0.2, marginTop: 6, textAlign: 'center', paddingHorizontal: 32 },
});
