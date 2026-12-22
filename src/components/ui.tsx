import { Image } from 'expo-image';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import type { ReactNode } from 'react';
import { Alert, Linking, Platform, RefreshControl, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Pressable } from '@/components/pressable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { ThemeToggle } from '@/components/theme-toggle';
import { Brand, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// ── Links ────────────────────────────────────────────────────────────────────
/** Website pages open in a light in-app browser tab; mail / phone / WhatsApp open their own apps. */
export function openLink(url: string) {
  // No mail / phone / browser app on the device: say so instead of failing silently.
  const failed = () => Alert.alert('Could not open', url.startsWith('mailto:') ? `No email app found. Write to us at ${url.slice(7)}.`
    : url.startsWith('tel:') ? `Calling is not available on this device. Our number is ${url.slice(4)}.`
      : 'No app found to open this link.');
  if (/^https?:\/\//.test(url) && !/wa\.me|whatsapp\.com|facebook\.com|instagram\.com/.test(url)) {
    WebBrowser.openBrowserAsync(url, { toolbarColor: Brand.navy, controlsColor: '#ffffff', showTitle: true })
      .catch(() => Linking.openURL(url).catch(failed));
    return;
  }
  Linking.openURL(url).catch(failed);
}

/** Leaves the screen; if there is nothing to go back to (opened from a link), goes Home instead. */
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

// ── Screen ───────────────────────────────────────────────────────────────────
/**
 * Scrolling page with correct safe areas on every phone size (notch, punch-hole, gesture bar, tablets).
 * `tab`: a tab screen — the hero runs under the status bar and room is left for the tab bar.
 * Content is centred with a max width so it never stretches on tablets / foldables.
 */
export function Screen({ children, tab = false, refreshing, onRefresh }: {
  children: ReactNode; tab?: boolean; refreshing?: boolean; onRefresh?: () => void;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  // Android native tabs already add the bottom inset for the tab bar; iOS needs the tab bar height (≈ 49).
  // Every page now sits inside a tab, so the same rule applies to all of them.
  void tab;
  const bottom = Platform.OS === 'ios' ? insets.bottom + 49 + Spacing.xl : Spacing.xl;
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.background }}
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={{ paddingBottom: bottom, paddingLeft: insets.left, paddingRight: insets.right }}
      refreshControl={onRefresh ? (
        <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor="#ffffff" colors={[Brand.purple]} progressViewOffset={insets.top} />
      ) : undefined}
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

/** Keeps page content to a comfortable width and adds the side margins. */
export function Content({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.content, style]}>{children}</View>;
}

// ── Brand ────────────────────────────────────────────────────────────────────
export function Logo({ size = 36, showName = true, light = false }: { size?: number; showName?: boolean; light?: boolean }) {
  const t = useTheme();
  return (
    <View style={styles.row}>
      <Image source={require('@/assets/images/logo.png')} style={{ width: size, height: size }} contentFit="contain" />
      {showName && (
        <Text style={[styles.logoText, { color: light ? '#ffffff' : t.text, fontSize: size * 0.55 }]}>TestGenius</Text>
      )}
    </View>
  );
}

/** Gradient header like the website hero (navy → purple), drawn under the status bar on tab screens. */
export function Hero({ badge, title, subtitle, children, tab = true }: {
  badge?: string; title: string; subtitle?: string; children?: ReactNode; tab?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const t = useTheme();
  return (
    <View style={[styles.hero, { backgroundImage: t.hero, backgroundColor: t.heroBg, borderBottomColor: t.heroBorder, borderBottomWidth: t.dark ? 1 : 0, paddingTop: (tab ? insets.top : 0) + Spacing.xxl }]}>
      <View style={[styles.heroGlow, { backgroundColor: t.heroGlow }]} pointerEvents="none" />
      {tab && <ThemeToggle />}
      <Content style={{ alignItems: 'center' }}>
        {tab && <View style={{ marginBottom: Spacing.xl }}><Logo light /></View>}
        {badge && <View style={styles.heroBadge}><Text style={styles.heroBadgeText}>{badge}</Text></View>}
        <Text style={styles.heroTitle}>{title}</Text>
        {subtitle && <Text style={styles.heroSubtitle}>{subtitle}</Text>}
        {children}
      </Content>
    </View>
  );
}

// ── Building blocks ──────────────────────────────────────────────────────────
export function SectionHead({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', marginBottom: Spacing.lg }}>
      {eyebrow && (
        <View style={[styles.pill, { backgroundColor: t.chip }]}>
          <Text style={[styles.pillText, { color: t.chipText }]}>{eyebrow}</Text>
        </View>
      )}
      <Text style={[styles.sectionTitle, { color: t.text }]}>{title}</Text>
      {subtitle && <Text style={[styles.sectionSub, { color: t.muted }]}>{subtitle}</Text>}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }, style]}>{children}</View>;
}

/** Icon + title + text card (the website's feature / reason cards). */
export function FeatureCard({ icon, title, text, tint = Brand.purple }: { icon: IconName; title: string; text: string; tint?: string }) {
  const t = useTheme();
  return (
    <Card style={styles.featureCard}>
      <View style={[styles.iconBox, { backgroundColor: t.chip }]}><Icon name={icon} size={20} color={tint} /></View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.cardTitle, { color: t.text }]}>{title}</Text>
        <Text style={[styles.cardText, { color: t.body }]}>{text}</Text>
      </View>
    </Card>
  );
}

/** Tappable row used for links and contact options. */
export function LinkRow({ icon, title, subtitle, onPress, tint = Brand.purple, external = false, whatsapp = false }: {
  icon?: IconName; title: string; subtitle?: string; onPress: () => void; tint?: string; external?: boolean;
  /** Official WhatsApp logo on WhatsApp green (same mark as the website). */
  whatsapp?: boolean;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: 'rgba(124,58,237,0.12)' }}
      style={({ pressed }) => [styles.linkRow, { backgroundColor: t.card, borderColor: t.border, opacity: pressed && Platform.OS === 'ios' ? 0.7 : 1 }]}>
      {whatsapp ? (
        <View style={[styles.iconBox, { backgroundColor: Brand.whatsapp }]}>
          <Image source={require('@/assets/images/whatsapp.png')} style={{ width: 24, height: 24 }} contentFit="contain" accessibilityIgnoresInvertColors />
        </View>
      ) : (
        <View style={[styles.iconBox, { backgroundColor: t.chip }]}><Icon name={icon ?? 'chevron'} size={20} color={tint} /></View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={[styles.cardTitle, { color: t.text, marginBottom: subtitle ? 2 : 0 }]}>{title}</Text>
        {subtitle && <Text style={[styles.cardText, { color: t.muted }]} numberOfLines={2}>{subtitle}</Text>}
      </View>
      <Icon name={external ? 'external' : 'chevron'} size={18} color={t.muted} />
    </Pressable>
  );
}

export function Button({ label, onPress, variant = 'solid', icon }: {
  label: string; onPress: () => void; variant?: 'solid' | 'outline' | 'white'; icon?: IconName;
}) {
  const bg = variant === 'solid' ? Brand.purple : variant === 'white' ? '#ffffff' : 'transparent';
  const fg = variant === 'white' ? Brand.navy : '#ffffff';
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
      style={({ pressed }) => [styles.button, { backgroundColor: bg, borderWidth: variant === 'outline' ? 1 : 0, opacity: pressed && Platform.OS === 'ios' ? 0.8 : 1 }]}>
      <Text style={[styles.buttonText, { color: fg }]}>{label}</Text>
      {icon && <Icon name={icon} size={16} color={fg} />}
    </Pressable>
  );
}

/** Friendly message with a Try again button, used when data could not load. */
export function ErrorState({ title = 'Could not load', message = 'Check your internet connection and try again.', onRetry, icon = 'refresh', detail }: {
  title?: string; message?: string; onRetry?: () => void; icon?: IconName;
  /** Small technical reason (e.g. "HTTP 401") so problems can be identified from a screenshot. */
  detail?: string;
}) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.xxl, paddingHorizontal: Spacing.xl }}>
      <View style={[styles.iconBox, { backgroundColor: t.chip, width: 52, height: 52, borderRadius: 16 }]}><Icon name={icon} size={24} color={Brand.purple} /></View>
      <Text style={{ color: t.text, fontSize: 16, fontWeight: '800', textAlign: 'center' }}>{title}</Text>
      <Text style={{ color: t.muted, fontSize: 13.5, textAlign: 'center', lineHeight: 20 }}>{message}</Text>
      {!!detail && <Text style={{ color: t.muted, fontSize: 11, textAlign: 'center', opacity: 0.8 }}>{detail}</Text>}
      {onRetry && (
        <Pressable onPress={onRetry} style={{ marginTop: Spacing.sm, backgroundColor: Brand.purple, borderRadius: Radius.full, paddingHorizontal: Spacing.xl, height: 42, justifyContent: 'center' }}
          accessibilityRole="button">
          <Text style={{ color: '#ffffff', fontWeight: '700' }}>Try again</Text>
        </Pressable>
      )}
    </View>
  );
}

/** Green notice box (the website's "Good to know" callout). */
export function Notice({ title, children }: { title: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={[styles.notice, { backgroundColor: t.dark ? 'rgba(16,185,129,0.1)' : '#ecfdf5', borderColor: t.dark ? 'rgba(16,185,129,0.25)' : '#d1fae5' }]}>
      <Icon name="shield" size={18} color={Brand.emerald} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.cardTitle, { color: t.text, marginBottom: 2 }]}>{title}</Text>
        <Text style={[styles.cardText, { color: t.body }]}>{children}</Text>
      </View>
    </View>
  );
}

export const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: Spacing.xl },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  logoText: { fontWeight: '800', letterSpacing: -0.3 },
  hero: { paddingBottom: Spacing.xxxl + 4, overflow: 'hidden' },
  heroGlow: { position: 'absolute', top: -80, right: -60, width: 240, height: 240, borderRadius: 120, backgroundColor: 'rgba(255,255,255,0.08)' },
  heroBadge: { backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 14, paddingVertical: 6, borderRadius: Radius.full, marginBottom: Spacing.lg },
  heroBadgeText: { color: '#ffffff', fontSize: 13, fontWeight: '600' },
  heroTitle: { color: '#ffffff', fontSize: 28, lineHeight: 34, fontWeight: '800', textAlign: 'center', letterSpacing: -0.5 },
  heroSubtitle: { color: '#e9d5ff', fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: Spacing.md },
  pill: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: Radius.full, marginBottom: Spacing.sm },
  pillText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
  sectionTitle: { fontSize: 22, fontWeight: '800', textAlign: 'center', letterSpacing: -0.3 },
  sectionSub: { fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 6 },
  card: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.lg },
  featureCard: { flexDirection: 'row', gap: Spacing.md, alignItems: 'flex-start' },
  iconBox: { width: 40, height: 40, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  cardText: { fontSize: 13.5, lineHeight: 20 },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, overflow: 'hidden' },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 13, paddingHorizontal: Spacing.xl, borderRadius: Radius.md, borderColor: 'rgba(255,255,255,0.45)', overflow: 'hidden', flex: 1 },
  buttonText: { fontSize: 15, fontWeight: '700' },
  notice: { flexDirection: 'row', gap: Spacing.md, borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.lg },
  gap: { gap: Spacing.md },
  section: { paddingVertical: Spacing.xxxl },
});
