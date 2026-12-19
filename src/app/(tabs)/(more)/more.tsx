import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Content, Hero, LinkRow, Logo, Screen, SectionHead, openLink, styles as ui } from '@/components/ui';
import { CONTACT, SITE_URL, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function MoreScreen() {
  const t = useTheme();
  const version = Constants.expoConfig?.version ?? '1.0.0';
  return (
    <Screen tab>
      <Hero title="More" subtitle="About TestGenius, help and policies." />

      <Content style={ui.section}>
        <SectionHead eyebrow="TestGenius" title="About & help" />
        <View style={ui.gap}>
          <LinkRow icon="info" title="About us" subtitle="Who we are and how the app works" onPress={() => router.push('/about')} />
          <LinkRow icon="mail" title="Contact us" subtitle="Questions, feedback or a wrong MCQ" onPress={() => router.push('/contact')} />
          <LinkRow icon="chat" title="WhatsApp channel" subtitle="Updates and new MCQs" tint="#25d366" onPress={() => openLink(CONTACT.whatsappChannel)} external />
        </View>
      </Content>

      <View style={{ backgroundColor: t.card, borderTopWidth: 1, borderBottomWidth: 1, borderColor: t.border }}>
        <Content style={ui.section}>
          <SectionHead eyebrow="Legal" title="Policies" />
          <View style={ui.gap}>
            <LinkRow icon="policy" title="Privacy Policy" subtitle="What the app collects (very little) and why" onPress={() => router.push('/privacy')} />
            <LinkRow icon="terms" title="Terms & Conditions" subtitle="The simple rules for using the app" onPress={() => router.push('/terms')} />
            <LinkRow icon="disclaimer" title="Disclaimer" subtitle="Independent platform, not affiliated with any government body" onPress={() => router.push('/disclaimer')} />
            <LinkRow icon="verified" title="Editorial Policy" subtitle="How we write and check our MCQs" onPress={() => openLink(`${SITE_URL}/editorial-policy`)} external />
          </View>
        </Content>
      </View>

      <Content style={[ui.section, { alignItems: 'center', gap: Spacing.sm }]}>
        <Logo size={40} />
        <Text style={{ color: t.muted, fontSize: 13 }}>Version {version}</Text>
        <Text style={{ color: t.muted, fontSize: 11.5, textAlign: 'center', lineHeight: 17, marginTop: Spacing.sm }}>
          TestGenius is an independent educational platform, not affiliated with FPSC, PPSC, NTS or any government body.
        </Text>
        <Text style={{ color: t.muted, fontSize: 11.5 }}>© {new Date().getFullYear()} TestGenius. All rights reserved.</Text>
      </Content>
    </Screen>
  );
}
