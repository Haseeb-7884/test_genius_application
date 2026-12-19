import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { ErrorState } from '@/components/ui';
import { useTabBarSpace } from '@/components/tab-stack';
import { Brand, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { fetchCatalog, formatCount, type Difficulty, type Subject } from '@/lib/api';
import { DRILL_COUNT, DRILL_SECONDS, MOCK_SECONDS_PER_QUESTION, MOCK_SIZES, MODE_LIST, PRACTICE_COUNT, type Mode } from '@/lib/modes';

const LEVELS: { id: Difficulty | null; label: string; color: string }[] = [
  { id: null, label: 'Mixed', color: Brand.purple },
  { id: 'easy', label: 'Easy', color: '#059669' },
  { id: 'medium', label: 'Medium', color: '#d97706' },
  { id: 'hard', label: 'Hard', color: '#dc2626' },
];

export default function SubjectScreen() {
  const t = useTheme();
  const tabSpace = useTabBarSpace();
  const params = useLocalSearchParams<{ slug: string; mode?: string }>();
  const [subject, setSubject] = useState<Subject | null | undefined>(undefined);
  const [mode, setMode] = useState<Mode>((['practice', 'drill', 'mock'].includes(params.mode || '') ? params.mode : 'practice') as Mode);
  const [level, setLevel] = useState<Difficulty | null>(null);
  const [mockSize, setMockSize] = useState<number>(MOCK_SIZES[0]);

  const [offline, setOffline] = useState(false);
  const load = useCallback(() => {
    setSubject(undefined); setOffline(false);
    fetchCatalog().then((c) => setSubject(c.subjects.find((x) => x.slug === params.slug) || null)).catch(() => { setOffline(true); setSubject(null); });
  }, [params.slug]);
  useEffect(() => { load(); }, [load]);

  if (subject === undefined) return <Center><ActivityIndicator color={Brand.purple} /></Center>;
  if (!subject) {
    return (
      <Center>
        {offline
          ? <ErrorState title="You seem to be offline" onRetry={load} />
          : <ErrorState title="Subject not found" message="It may have been renamed. Find it again from the Subjects tab." icon="search" />}
      </Center>
    );
  }

  const countFor = (d: Difficulty | null) => (d ? subject[d] : subject.total);
  const count = mode === 'practice' ? PRACTICE_COUNT : mode === 'drill' ? DRILL_COUNT : mockSize;
  const available = countFor(level);
  const canStart = available > 0;

  const summary = mode === 'practice'
    ? `${Math.min(count, available)} questions · no timer · instant answers`
    : mode === 'drill'
      ? `${Math.min(count, available)} questions · ${DRILL_SECONDS}s each · keep your streak`
      : `${Math.min(count, available)} questions · ${Math.round((Math.min(count, available) * MOCK_SECONDS_PER_QUESTION) / 60)} minutes · result at the end`;

  const start = () => router.push({
    pathname: '/quiz',
    params: { subjectId: subject.id, subjectName: subject.name, mode, difficulty: level || '', count: String(count) },
  });

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <Stack.Screen options={{ title: subject.name }} />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[s.wrap, { paddingBottom: tabSpace + 110 }]}>
        {/* Subject summary */}
        <View style={s.hero}>
          <Text style={s.heroCat}>{subject.categoryName}</Text>
          <Text style={s.heroTitle}>{subject.name}</Text>
          <Text style={s.heroMeta}>{formatCount(subject.total)} MCQs</Text>
          <View style={s.split}>
            {LEVELS.slice(1).map((l) => (
              <View key={l.label} style={s.splitItem}>
                <View style={[s.dot, { backgroundColor: l.color }]} />
                <Text style={s.splitText}>{l.label} {formatCount(countFor(l.id))}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Mode picker */}
        <Text style={[s.label, { color: t.text }]}>Choose a mode</Text>
        <View style={{ gap: Spacing.sm }}>
          {MODE_LIST.map((m) => {
            const on = m.id === mode;
            return (
              <Pressable key={m.id} onPress={() => setMode(m.id)} accessibilityRole="radio" accessibilityState={{ selected: on }}
                style={[s.mode, { backgroundColor: t.card, borderColor: on ? m.color : t.border, borderWidth: on ? 2 : 1 }]}>
                <View style={[s.modeIcon, { backgroundColor: m.soft }]}><Icon name={m.icon} size={22} color={m.color} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={[s.modeTitle, { color: t.text }]}>{m.title}</Text>
                  <Text style={{ color: t.muted, fontSize: 12.5, marginTop: 1 }} numberOfLines={2}>{m.description}</Text>
                </View>
                <View style={[s.radio, { borderColor: on ? m.color : t.border }]}>{on && <View style={[s.radioDot, { backgroundColor: m.color }]} />}</View>
              </Pressable>
            );
          })}
        </View>

        {/* Options */}
        <Text style={[s.label, { color: t.text }]}>Difficulty</Text>
        <View style={s.chips}>
          {LEVELS.map((l) => {
            const on = l.id === level;
            const n = countFor(l.id);
            return (
              <Pressable key={l.label} onPress={() => setLevel(l.id)} disabled={!n}
                style={[s.chip, { backgroundColor: on ? l.color : t.card, borderColor: on ? l.color : t.border, opacity: n ? 1 : 0.45 }]}>
                <Text style={{ color: on ? '#ffffff' : t.text, fontWeight: '700', fontSize: 13.5 }}>{l.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {mode === 'mock' && (
          <>
            <Text style={[s.label, { color: t.text }]}>Test length</Text>
            <View style={s.chips}>
              {MOCK_SIZES.map((n) => {
                const on = n === mockSize;
                return (
                  <Pressable key={n} onPress={() => setMockSize(n)}
                    style={[s.chip, { flex: 1, backgroundColor: on ? '#2563eb' : t.card, borderColor: on ? '#2563eb' : t.border }]}>
                    <Text style={{ color: on ? '#ffffff' : t.text, fontWeight: '700', fontSize: 13.5, textAlign: 'center' }}>
                      {n} MCQs · {Math.round((n * MOCK_SECONDS_PER_QUESTION) / 60)} min
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>

      {/* Sticky start bar */}
      <View style={[s.bar, { backgroundColor: t.card, borderColor: t.border, bottom: tabSpace, paddingBottom: Spacing.md }]}>
        <View style={s.barInner}>
          <Text style={{ color: t.muted, fontSize: 12.5, flex: 1 }} numberOfLines={2}>{canStart ? summary : 'No questions at this level yet.'}</Text>
          <Pressable onPress={start} disabled={!canStart} style={[s.start, { opacity: canStart ? 1 : 0.5 }]} accessibilityRole="button">
            <Icon name="play" size={16} color="#ffffff" />
            <Text style={s.startText}>Start</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function Center({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.background, padding: Spacing.xl }}>{children}</View>;
}

const s = StyleSheet.create({
  wrap: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', padding: Spacing.lg },
  hero: { backgroundImage: Brand.heroGradient, backgroundColor: Brand.navy, borderRadius: Radius.xl, padding: Spacing.xl, gap: 2, overflow: 'hidden' },
  heroCat: { color: '#ddd6fe', fontSize: 12.5, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6 },
  heroTitle: { color: '#ffffff', fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
  heroMeta: { color: '#e9d5ff', fontSize: 13.5, marginTop: 2 },
  split: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, marginTop: Spacing.md },
  splitItem: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  splitText: { color: '#ffffff', fontSize: 12, fontWeight: '600' },
  label: { fontSize: 16, fontWeight: '800', marginTop: Spacing.xxl, marginBottom: Spacing.md },
  mode: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, borderRadius: Radius.lg, padding: Spacing.md },
  modeIcon: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  modeTitle: { fontSize: 15.5, fontWeight: '800' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: { borderWidth: 1, borderRadius: Radius.full, paddingHorizontal: Spacing.lg, paddingVertical: 9 },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopWidth: 1, paddingTop: Spacing.md },
  barInner: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: Spacing.lg, flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  start: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Brand.purple, borderRadius: Radius.full, paddingHorizontal: Spacing.xl, height: 46, boxShadow: '0 4px 12px rgba(124,58,237,0.35)' },
  startText: { color: '#ffffff', fontSize: 15.5, fontWeight: '800' },
});
