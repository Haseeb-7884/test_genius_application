import { Text, View } from 'react-native';

import { Card, Content, Hero, Screen, styles as ui } from '@/components/ui';
import { Brand, Spacing } from '@/constants/theme';
import type { LegalDoc } from '@/content/legal';
import { useTheme } from '@/hooks/use-theme';

/** Privacy / Terms / Disclaimer: hero, intro box and numbered section cards — the website's legal layout. */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  const t = useTheme();
  return (
    <Screen>
      <Hero tab={false} badge="Legal" title={doc.title} subtitle={doc.subtitle}>
        <Text style={{ color: '#ddd6fe', fontSize: 12, marginTop: Spacing.md }}>Last updated: {doc.updated}</Text>
      </Hero>
      <Content style={{ paddingTop: Spacing.xl, gap: Spacing.md }}>
        <View style={{ backgroundColor: t.chip, borderRadius: 18, padding: Spacing.lg }}>
          <Text style={[ui.cardText, { color: t.body, fontSize: 14.5, lineHeight: 22 }]}>{doc.intro}</Text>
        </View>
        {doc.sections.map((s, i) => (
          <Card key={s.title}>
            <View style={[ui.row, { marginBottom: Spacing.sm, gap: Spacing.md }]}>
              <View style={{ width: 30, height: 30, borderRadius: 9, backgroundImage: Brand.heroGradient, backgroundColor: Brand.purple, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>{i + 1}</Text>
              </View>
              <Text style={[ui.cardTitle, { color: t.text, flex: 1, marginBottom: 0, fontSize: 16 }]}>{s.title}</Text>
            </View>
            {s.paragraphs?.map((p) => (
              <Text key={p.slice(0, 40)} style={[ui.cardText, { color: t.body, fontSize: 14.5, lineHeight: 22, marginTop: Spacing.xs }]}>{p}</Text>
            ))}
            {s.bullets?.map((b) => (
              <View key={b} style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.xs }}>
                <Text style={{ color: Brand.purple, fontSize: 15, lineHeight: 22 }}>•</Text>
                <Text style={[ui.cardText, { color: t.body, fontSize: 14.5, lineHeight: 22, flex: 1 }]}>{b}</Text>
              </View>
            ))}
          </Card>
        ))}
      </Content>
    </Screen>
  );
}
