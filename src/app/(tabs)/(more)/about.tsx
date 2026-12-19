import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Button, Card, Content, FeatureCard, Hero, Screen, SectionHead, styles as ui } from '@/components/ui';
import { Brand, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const VALUES: [IconName, string, string][] = [
  ['verified', 'Accuracy first', 'Every question is reviewed before it goes live, and corrections are made quickly.'],
  ['heart', 'Free for everyone', 'No paywalls and no account needed. Good preparation should not depend on what you can pay.'],
  ['phone', 'Built for mobile', 'Fast screens that work on slow connections and mid-range phones.'],
  ['flag', 'Made for Pakistan', 'Content shaped around the exams, subjects and departments that matter here.'],
];

const PROCESS: [string, string][] = [
  ['Collect', 'We gather questions and syllabi from past papers and trusted sources.'],
  ['Review', 'The editorial team checks answers, facts, dates and wording before publishing.'],
  ['Publish', 'Content goes live with clear subjects, categories and dates.'],
  ['Improve', 'Reader reports help us fix mistakes and keep pages up to date.'],
];

const QUALIFICATIONS = ['CMA Finalist', 'MS Project Management', 'LLB', 'MBA Finance', 'BBA'];

export default function AboutScreen() {
  const t = useTheme();
  return (
    <Screen>
      <Hero tab={false} badge="About us" title="Helping Pakistan prepare, one question at a time"
        subtitle="TestGenius is a free MCQ practice platform built for students and job seekers across Pakistan." />

      {/* Founder */}
      <Content style={ui.section}>
        <SectionHead eyebrow="Leadership" title="Meet the Founder" />
        <View style={{ borderRadius: 24, overflow: 'hidden', backgroundImage: t.hero, backgroundColor: t.heroBg, borderWidth: t.dark ? 1 : 0, borderColor: t.heroBorder }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.lg, padding: Spacing.xl }}>
            <Image source={require('@/assets/images/founder.jpg')} style={{ width: 84, height: 84, borderRadius: 18 }} contentFit="cover" transition={150} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#fff', fontSize: 19, fontWeight: '800' }}>Muhammad Adnan</Text>
              <Text style={{ color: '#ddd6fe', fontSize: 13, marginTop: 2 }}>Founder, TestGenius</Text>
            </View>
          </View>
          <View style={{ backgroundColor: 'rgba(255,255,255,0.08)', padding: Spacing.xl, gap: Spacing.md }}>
            <Text style={{ color: '#f5f3ff', fontSize: 14.5, lineHeight: 22 }}>
              Competitive exams decide careers, yet good preparation material is often scattered, outdated or expensive.
            </Text>
            <Text style={{ color: '#f5f3ff', fontSize: 14.5, lineHeight: 22 }}>
              We built TestGenius to bring thousands of practice MCQs into one place, free for every candidate, so that a fair start does not depend on what you can pay.
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
              {QUALIFICATIONS.map((q) => (
                <View key={q} style={{ backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 }}>
                  <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>{q}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </Content>

      <Content>
        <Card>
          <Text style={[ui.cardTitle, { color: t.text, fontSize: 17 }]}>Our mission</Text>
          <Text style={[ui.cardText, { color: t.body, fontSize: 14.5, lineHeight: 22 }]}>
            Competitive exams decide careers, yet good preparation material is often scattered, outdated or expensive. We bring practice MCQs for every major exam into one app, free and easy to use, so every candidate gets a fair start.
          </Text>
        </Card>
      </Content>

      <Content style={ui.section}>
        <SectionHead eyebrow="In this app" title="Three ways to practise" />
        <View style={ui.gap}>
          <FeatureCard icon="book" title="Practice" text="Learn at your own pace with the answer and explanation after every question." />
          <FeatureCard icon="bolt" title="Drill" text="Quick 10-question rounds at one level, against the clock. Build a streak." tint="#ea580c" />
          <FeatureCard icon="schedule" title="Mock test" text="A timed test with the real exam feel, and a full result at the end." tint="#2563eb" />
        </View>
      </Content>

      <View style={{ backgroundColor: t.card, borderTopWidth: 1, borderBottomWidth: 1, borderColor: t.border }}>
        <Content style={ui.section}>
          <SectionHead eyebrow="Our values" title="What we stand for" />
          <View style={ui.gap}>
            {VALUES.map(([icon, title, text]) => <FeatureCard key={title} icon={icon} title={title} text={text} />)}
          </View>
        </Content>
      </View>

      <Content style={ui.section}>
        <SectionHead eyebrow="Editorial process" title="How we keep content reliable" />
        <View style={ui.gap}>
          {PROCESS.map(([title, text], i) => (
            <View key={title} style={{ flexDirection: 'row', gap: Spacing.md }}>
              <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: Brand.purple, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#fff', fontWeight: '800' }}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[ui.cardTitle, { color: t.text }]}>{title}</Text>
                <Text style={[ui.cardText, { color: t.body }]}>{text}</Text>
              </View>
            </View>
          ))}
        </View>
      </Content>

      <Content>
        <View style={{ borderRadius: 24, padding: Spacing.xxl, backgroundImage: t.hero, backgroundColor: t.heroBg, borderWidth: t.dark ? 1 : 0, borderColor: t.heroBorder, alignItems: 'center', gap: Spacing.sm }}>
          <Icon name="chat" size={26} color="#ffffff" />
          <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800', textAlign: 'center' }}>Found a mistake or have a suggestion?</Text>
          <Text style={{ color: '#e9d5ff', fontSize: 14, textAlign: 'center' }}>Tell us and we will review and fix it.</Text>
          <View style={{ flexDirection: 'row', marginTop: Spacing.sm, alignSelf: 'stretch' }}>
            <Button label="Get in touch" variant="white" icon="arrow" onPress={() => router.push('/contact')} />
          </View>
        </View>
      </Content>
    </Screen>
  );
}
