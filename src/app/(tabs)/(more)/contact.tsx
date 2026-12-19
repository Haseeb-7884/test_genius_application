import { router } from 'expo-router';
import { Text, View } from 'react-native';

import type { IconName } from '@/components/icon';
import { Content, FeatureCard, Hero, LinkRow, Screen, SectionHead, openLink, styles as ui } from '@/components/ui';
import { Brand, CONTACT, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const REASONS: [IconName, string, string][] = [
  ['flag', 'Report a mistake', 'Wrong answer, typo or outdated date? Tell us the page and we will check it.'],
  ['lightbulb', 'Suggest a topic', 'Want a subject or exam covered? We read every suggestion.'],
  ['quiz', 'Question feedback', 'Think a question is unclear or in the wrong subject? Send us the question text.'],
  ['support', 'General support', 'Trouble using the app or anything else? We are happy to help.'],
];

const WHATSAPP_TEXT = encodeURIComponent('Hi TestGenius, I have a question about');

export default function ContactScreen() {
  const t = useTheme();
  return (
    <Screen>
      <Hero tab={false} badge="We reply within 24 hours" title="Get in touch"
        subtitle="Questions, corrections or ideas for TestGenius? Pick the way that suits you below." />

      <Content style={ui.section}>
        <SectionHead title="Contact us" subtitle="Tap an option to open it on your phone." />
        <View style={ui.gap}>
          <LinkRow icon="mail" title="Email us" subtitle={`${CONTACT.email} · we reply within 24 hours`} onPress={() => openLink(`mailto:${CONTACT.email}`)} />
          <LinkRow icon="chat" title="Chat on WhatsApp" subtitle={`${CONTACT.phone} · usually replies within minutes`} tint={Brand.whatsapp}
            onPress={() => openLink(`https://wa.me/${CONTACT.whatsappNumber}?text=${WHATSAPP_TEXT}`)} external />
          <LinkRow icon="call" title="Call us" subtitle={`${CONTACT.phone} · Mon–Fri, 9am–6pm`} onPress={() => openLink(`tel:${CONTACT.phone.replace(/\s/g, '')}`)} />
        </View>
      </Content>

      <View style={{ backgroundColor: t.card, borderTopWidth: 1, borderBottomWidth: 1, borderColor: t.border }}>
        <Content style={ui.section}>
          <SectionHead eyebrow="Official channels" title="Find TestGenius on social media" subtitle="Daily MCQs, exam updates and tips." />
          <View style={ui.gap}>
            <LinkRow icon="campaign" title="WhatsApp Channel" subtitle="New MCQs and exam updates, first" tint={Brand.whatsapp} onPress={() => openLink(CONTACT.whatsappChannel)} external />
            <LinkRow icon="group" title="Facebook" subtitle="Follow our page" tint="#1877F2" onPress={() => openLink(CONTACT.facebook)} external />
            <LinkRow icon="public" title="Instagram" subtitle="@testgenius.pk" tint="#E1306C" onPress={() => openLink(CONTACT.instagram)} external />
          </View>
        </Content>
      </View>

      <Content style={ui.section}>
        <SectionHead title="How can we help?" />
        <View style={ui.gap}>
          {REASONS.map(([icon, title, text]) => <FeatureCard key={title} icon={icon} title={title} text={text} />)}
        </View>
      </Content>

      <Content style={{ gap: Spacing.md }}>
        <Text style={{ color: t.muted, fontSize: 13, textAlign: 'center' }}>Before you write, you may find your answer here:</Text>
        <LinkRow icon="info" title="About TestGenius" onPress={() => router.push('/about')} />
        <LinkRow icon="disclaimer" title="Disclaimer" onPress={() => router.push('/disclaimer')} />
      </Content>
    </Screen>
  );
}
