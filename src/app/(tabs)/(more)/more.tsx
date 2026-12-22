import Constants from 'expo-constants';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { ThemeToggle } from '@/components/theme-toggle';
import { LinkRow, Screen, openLink } from '@/components/ui';
import { Brand, CONTACT, MaxContentWidth, Radius, SITE_URL, Spacing, HeaderTopGap } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { isTapSoundOn, onTapSoundChange, playTap, setTapSound } from '@/lib/tap-sound';

export default function MoreScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen tab>
      {/* Header: same style as Home / Subjects (left-aligned, rounded bottom, toggle top-right). */}
      <View style={[s.header, { backgroundImage: t.hero, backgroundColor: t.heroBg, borderColor: t.heroBorder, borderWidth: t.dark ? 1 : 0, borderTopWidth: 0, paddingTop: insets.top + HeaderTopGap }]}>
        <View style={[s.glow, { backgroundColor: t.heroGlow }]} pointerEvents="none" />
        <ThemeToggle />
        <View style={s.wrap}>
          <View style={s.titleRow}>
            <View style={s.bigIcon}><Image source={require('@/assets/images/logo.png')} style={{ width: 34, height: 34 }} contentFit="contain" /></View>
            <View style={{ flex: 1 }}>
              <Text style={s.eyebrow}>TESTGENIUS</Text>
              <Text style={s.title}>More</Text>
              <Text style={s.hint} numberOfLines={1}>About us, help and policies</Text>
            </View>
          </View>
          <View style={s.chips}>
            <View style={s.chip}><Icon name="verified" size={14} color="#e9d5ff" /><Text style={s.chipText} maxFontSizeMultiplier={1.2}>Version {version}</Text></View>
            <View style={s.chip}><Icon name="heart" size={14} color="#e9d5ff" /><Text style={s.chipText} maxFontSizeMultiplier={1.2}>100% free</Text></View>
          </View>
        </View>
      </View>

      <View style={s.body}>
        <Text style={[s.label, { color: t.muted }]}>SETTINGS</Text>
        <View style={s.group}><SoundRow /></View>

        <Text style={[s.label, { color: t.muted }]}>ABOUT & HELP</Text>
        <View style={s.group}>
          <LinkRow icon="info" title="About us" subtitle="Who we are and how the app works" onPress={() => router.push('/about')} />
          <LinkRow icon="mail" title="Contact us" subtitle="Questions, feedback or a wrong MCQ" onPress={() => router.push('/contact')} />
          <LinkRow whatsapp title="WhatsApp channel" subtitle="New MCQs and exam updates" onPress={() => openLink(CONTACT.whatsappChannel)} external />
        </View>

        <Text style={[s.label, { color: t.muted }]}>POLICIES</Text>
        <View style={s.group}>
          <LinkRow icon="policy" title="Privacy Policy" subtitle="What the app collects (very little) and why" onPress={() => router.push('/privacy')} />
          <LinkRow icon="terms" title="Terms & Conditions" subtitle="The simple rules for using the app" onPress={() => router.push('/terms')} />
          <LinkRow icon="disclaimer" title="Disclaimer" subtitle="Independent platform, not affiliated with any government body" onPress={() => router.push('/disclaimer')} />
          <LinkRow icon="verified" title="Editorial Policy" subtitle="How we write and check our MCQs" onPress={() => openLink(`${SITE_URL}/editorial-policy`)} external />
        </View>

        <View style={[s.footer, { borderColor: t.border }]}>
          <Text style={{ color: t.muted, fontSize: 11.5, textAlign: 'center', lineHeight: 17 }}>
            TestGenius is an independent educational platform, not affiliated with FPSC, PPSC, NTS or any government body.
          </Text>
          <Text style={{ color: t.muted, fontSize: 11.5, marginTop: Spacing.xs }}>© {new Date().getFullYear()} TestGenius · Version {version}</Text>
        </View>
      </View>
    </Screen>
  );
}

// Tap sound on/off (saved on the phone). Turning it on plays one tap so the student hears it.
function SoundRow() {
  const t = useTheme();
  const [on, setOn] = useState(isTapSoundOn());
  useEffect(() => onTapSoundChange(setOn), []);
  const toggle = (v: boolean) => { setTapSound(v); if (v) playTap(); };
  return (
    <View style={[s.soundRow, { backgroundColor: t.card, borderColor: t.border }]}>
      <View style={[s.soundIcon, { backgroundColor: t.chip }]}><Icon name={on ? 'volume' : 'volumeOff'} size={20} color={Brand.purple} /></View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: t.text, fontSize: 15, fontWeight: '700', marginBottom: 2 }}>Tap sound</Text>
        <Text style={{ color: t.muted, fontSize: 13.5, lineHeight: 20 }} numberOfLines={2}>Soft click when you press a button</Text>
      </View>
      <Switch value={on} onValueChange={toggle} trackColor={{ true: Brand.purple, false: t.border }} thumbColor="#ffffff" accessibilityLabel="Tap sound" />
    </View>
  );
}

const s = StyleSheet.create({
  soundRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md },
  soundIcon: { width: 40, height: 40, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center' },
  header: { paddingBottom: Spacing.xl, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, overflow: 'hidden' },
  glow: { position: 'absolute', top: -80, right: -60, width: 240, height: 240, borderRadius: 120 },
  wrap: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: Spacing.lg },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingRight: 48 },
  bigIcon: { width: 54, height: 54, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.16)', borderColor: 'rgba(255,255,255,0.22)', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { color: '#c4b5fd', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  title: { color: '#ffffff', fontSize: 24, lineHeight: 30, fontWeight: '800', letterSpacing: -0.4, marginTop: 1 },
  hint: { color: '#ddd6fe', fontSize: 12.5, marginTop: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.lg },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.14)', paddingHorizontal: 12, height: 30, borderRadius: Radius.full },
  chipText: { color: '#ffffff', fontSize: 12.5, fontWeight: '600' },
  body: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: Spacing.lg },
  label: { fontSize: 11.5, fontWeight: '800', letterSpacing: 0.9, marginTop: Spacing.xxl, marginBottom: Spacing.sm },
  group: { gap: Spacing.sm },
  footer: { alignItems: 'center', borderTopWidth: 1, marginTop: Spacing.xxl, paddingTop: Spacing.lg },
});
