import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Pressable } from '@/components/pressable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemeToggle } from '@/components/theme-toggle';
import { Icon, type IconName } from '@/components/icon';
import { useTabBarSpace } from '@/components/tab-stack';
import { categoryIcon } from '@/components/tile';
import { ErrorState, goBack } from '@/components/ui';
import { Brand, MaxContentWidth, Radius, Spacing, HeaderTopGap } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { fetchCatalog, formatCount, lastConnectionProblem, type Difficulty, type Subject } from '@/lib/api';
import {
  CUSTOM_MAX, CUSTOM_MIN, CUSTOM_STEP, DRILL_COUNT, DRILL_SECONDS, MOCK_COUNT, MOCK_SECONDS_PER_QUESTION, MOCK_SIZES,
  MODES, MODE_LIST, PRACTICE_COUNT, PRACTICE_SIZES, type Mode,
} from '@/lib/modes';

const LEVELS: { id: Difficulty | null; label: string; color: string }[] = [
  { id: null, label: 'Mixed', color: Brand.purple },
  { id: 'easy', label: 'Easy', color: '#059669' },
  { id: 'medium', label: 'Medium', color: '#d97706' },
  { id: 'hard', label: 'Hard', color: '#dc2626' },
];

const minutes = (n: number) => Math.max(1, Math.round((n * MOCK_SECONDS_PER_QUESTION) / 60));

export default function SubjectScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const tabSpace = useTabBarSpace();
  // Small phones (under 360 dp wide, e.g. 320 dp): tighter gaps and padding so every row still fits on one line.
  const { width } = useWindowDimensions();
  const compact = width < 360;
  const gap = compact ? 6 : Spacing.sm;
  const params = useLocalSearchParams<{ slug: string; mode?: string }>();

  const [subject, setSubject] = useState<Subject | null | undefined>(undefined);
  const [offline, setOffline] = useState(false);
  const [mode, setMode] = useState<Mode>((['practice', 'drill', 'mock'].includes(params.mode || '') ? params.mode : 'practice') as Mode);
  const [level, setLevel] = useState<Difficulty | null>(null);
  // Chosen length per mode, so switching modes keeps each one's choice. `custom` = the stepper is open.
  const [sizes, setSizes] = useState({ practice: PRACTICE_COUNT, mock: MOCK_COUNT });
  const [custom, setCustom] = useState({ practice: false, mock: false });

  const load = useCallback(() => {
    setSubject(undefined); setOffline(false);
    fetchCatalog().then((c) => setSubject(c.subjects.find((x) => x.slug === params.slug) || null)).catch(() => { setOffline(true); setSubject(null); });
  }, [params.slug]);
  useEffect(() => { load(); }, [load]);

  const info = MODES[mode];
  const countFor = (d: Difficulty | null) => (!subject ? 0 : d ? subject[d] : subject.total);
  const available = countFor(level);
  const chosen = mode === 'drill' ? DRILL_COUNT : sizes[mode];
  const count = Math.min(chosen, available);
  const canStart = count > 0;
  const maxCustom = Math.max(CUSTOM_MIN, Math.min(CUSTOM_MAX, available));

  const setSize = (n: number) => { if (mode !== 'drill') setSizes((v) => ({ ...v, [mode]: n })); };
  const step = (dir: 1 | -1) => setSize(Math.min(maxCustom, Math.max(CUSTOM_MIN, chosen + dir * CUSTOM_STEP)));

  const summary = mode === 'practice' ? `${count} questions · no timer`
    : mode === 'drill' ? `${count} questions · ${DRILL_SECONDS}s each`
      : `${count} questions · ${minutes(count)} min`;

  const start = () => {
    if (!subject || !canStart) return;
    router.push({
      pathname: '/quiz',
      params: { subjectId: subject.id, subjectName: subject.name, mode, difficulty: level || '', count: String(count) },
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* ── Gradient header (same style as the category and Subjects screens) ── */}
      <View style={[s.header, { backgroundImage: t.hero, backgroundColor: t.heroBg, borderColor: t.heroBorder, borderWidth: t.dark ? 1 : 0, borderTopWidth: 0 }, { paddingTop: insets.top + HeaderTopGap }]}>
        <View style={[s.glow, { backgroundColor: t.heroGlow }]} pointerEvents="none" />
        <ThemeToggle />
        <View style={s.wrap}>
          <Pressable onPress={goBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Go back" style={s.back}>
            <Icon name="back" size={20} color="#ffffff" />
          </Pressable>
          <View style={s.titleRow}>
            <View style={s.bigIcon}><Icon name={subject ? categoryIcon(subject.name) : 'book'} size={26} color="#ffffff" /></View>
            <View style={{ flex: 1 }}>
              <Text style={s.eyebrow} numberOfLines={1}>{subject ? subject.categoryName.toUpperCase() : 'SUBJECT'}</Text>
              <Text style={s.title} numberOfLines={2}>{subject?.name || (subject === undefined ? 'Loading…' : 'Subject')}</Text>
            </View>
          </View>
          {subject && (
            <View style={s.chips}>
              <View style={s.chip}><Icon name="quiz" size={14} color="#e9d5ff" /><Text style={s.chipText}>{formatCount(subject.total)} MCQs</Text></View>
              <View style={s.chip}>
                {LEVELS.slice(1).map((l) => <View key={l.label} style={[s.dot, { backgroundColor: l.color }]} />)}
                <Text style={s.chipText}>Easy · Medium · Hard</Text>
              </View>
            </View>
          )}
        </View>
      </View>

      {subject === undefined ? (
        <ActivityIndicator color={Brand.purple} style={{ marginTop: Spacing.xxxl }} />
      ) : !subject ? (
        offline
          ? <ErrorState detail={lastConnectionProblem()} title="You seem to be offline" onRetry={load} />
          : <ErrorState title="Subject not found" message="It may have been renamed. Find it again from the Subjects tab." icon="search" />
      ) : (
        <>
          <ScrollView contentContainerStyle={[s.body, compact && { paddingHorizontal: Spacing.md }, { paddingBottom: tabSpace + 110 }]} showsVerticalScrollIndicator={false}>
            {/* ── Mode: three tiles in one row ── */}
            <Text style={[s.label, { color: t.text }]}>Choose a mode</Text>
            <View style={[s.modeRow, { gap }]}>
              {MODE_LIST.map((m) => {
                const on = m.id === mode;
                return (
                  <Pressable key={m.id} onPress={() => setMode(m.id)} accessibilityRole="radio" accessibilityState={{ selected: on }}
                    style={[s.modeTile, { backgroundColor: on ? m.soft : t.card, borderColor: on ? m.color : t.border, borderWidth: on ? 2 : 1 }]}>
                    {on && <View style={[s.tick, { backgroundColor: m.color }]}><Icon name="check" size={12} color="#ffffff" /></View>}
                    <View style={[s.modeIcon, { backgroundColor: on ? m.color : m.soft }]}><Icon name={m.icon} size={22} color={on ? '#ffffff' : m.color} /></View>
                    <Text style={[s.modeTitle, { color: t.text }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} maxFontSizeMultiplier={1.2}>{m.title.replace(' test', '')}</Text>
                    <Text style={[s.modeTag, { color: t.muted }]} numberOfLines={2} maxFontSizeMultiplier={1.2}>{m.tagline}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={[s.modeDesc, { color: t.body }]}>{info.description}</Text>

            {/* ── Session setup card ── */}
            <View style={[s.card, { backgroundColor: t.card, borderColor: t.border }, compact && { padding: Spacing.md }]}>
              <View style={s.cardHead}>
                <View style={[s.cardIcon, { backgroundColor: t.chip }]}><Icon name="tune" size={18} color={Brand.purple} /></View>
                <Text style={[s.cardTitle, { color: t.text }]}>Session setup</Text>
              </View>

              <Text style={[s.small, { color: t.muted }]}>DIFFICULTY</Text>
              <View style={[s.chipRow, { gap }]}>
                {LEVELS.map((l) => {
                  const n = countFor(l.id);
                  return (
                    <Option key={l.label} main={l.label} sub={formatCount(n)} on={l.id === level} color={l.color}
                      disabled={!n} compact={compact} onPress={() => setLevel(l.id)} />
                  );
                })}
              </View>

              <Text style={[s.small, { color: t.muted, marginTop: Spacing.lg }]}>{mode === 'mock' ? 'TEST LENGTH' : 'QUESTIONS'}</Text>
              {mode === 'drill' ? (
                <View style={[s.fixed, { backgroundColor: t.background, borderColor: t.border }]}>
                  <Icon name="bolt" size={16} color={info.color} />
                  <Text style={{ color: t.body, fontSize: 13.5, flex: 1 }}>A drill is always {DRILL_COUNT} quick questions, {DRILL_SECONDS} seconds each.</Text>
                </View>
              ) : (
                <>
                  <View style={[s.chipRow, { gap }]}>
                    {(mode === 'mock' ? MOCK_SIZES : PRACTICE_SIZES).map((n) => (
                      <Option key={n} main={String(n)} sub={mode === 'mock' ? `${minutes(n)} min` : 'MCQs'}
                        on={!custom[mode] && chosen === n} color={info.color} compact={compact}
                        disabled={n > available && n !== (mode === 'mock' ? MOCK_SIZES[0] : PRACTICE_SIZES[0])}
                        onPress={() => { setCustom((c) => ({ ...c, [mode]: false })); setSize(n); }} />
                    ))}
                    <Option icon="tune" sub="Custom" on={custom[mode]} color={info.color} compact={compact}
                      onPress={() => { setCustom((c) => ({ ...c, [mode]: true })); setSize(Math.min(maxCustom, Math.max(CUSTOM_MIN, chosen))); }} />
                  </View>

                  {custom[mode] && (
                    <View style={[s.stepper, { backgroundColor: t.background, borderColor: t.border }]}>
                      <Pressable onPress={() => step(-1)} disabled={chosen <= CUSTOM_MIN} accessibilityLabel="Fewer questions"
                        style={[s.stepBtn, { backgroundColor: t.card, borderColor: t.border, opacity: chosen <= CUSTOM_MIN ? 0.4 : 1 }]}>
                        <Icon name="minus" size={20} color={t.text} />
                      </Pressable>
                      <View style={{ flex: 1, alignItems: 'center' }}>
                        <Text style={[s.stepValue, { color: t.text }]}>{chosen}</Text>
                        <Text style={{ color: t.muted, fontSize: 12 }}>
                          {mode === 'mock' ? `questions · ${minutes(chosen)} min` : 'questions'} · max {maxCustom}
                        </Text>
                      </View>
                      <Pressable onPress={() => step(1)} disabled={chosen >= maxCustom} accessibilityLabel="More questions"
                        style={[s.stepBtn, { backgroundColor: t.card, borderColor: t.border, opacity: chosen >= maxCustom ? 0.4 : 1 }]}>
                        <Icon name="plus" size={20} color={t.text} />
                      </Pressable>
                    </View>
                  )}
                </>
              )}

              {chosen > available && available > 0 && (
                <Text style={[s.note, { color: t.muted }]}>Only {available} questions at this level, so your session will have {available}.</Text>
              )}
            </View>
          </ScrollView>

          {/* ── Start bar ── */}
          <View style={[s.bar, { backgroundColor: t.card, borderColor: t.border, bottom: tabSpace }]}>
            <View style={s.barInner}>
              <View style={[s.barIcon, { backgroundColor: info.soft }]}><Icon name={info.icon} size={20} color={info.color} /></View>
              <View style={{ flex: 1 }}>
                <Text style={[s.barTitle, { color: t.text }]} numberOfLines={1}>{info.title}</Text>
                <Text style={{ color: t.muted, fontSize: 12.5 }} numberOfLines={1}>{canStart ? summary : 'No questions at this level yet'}</Text>
              </View>
              <Pressable onPress={start} disabled={!canStart} accessibilityRole="button"
                style={[s.start, { backgroundColor: info.color, opacity: canStart ? 1 : 0.5, boxShadow: `0 4px 12px ${info.soft}` }]}>
                <Icon name="play" size={16} color="#ffffff" />
                <Text style={s.startText}>Start</Text>
              </Pressable>
            </View>
          </View>
        </>
      )}
    </View>
  );
}

/** One option button. All options share the same size and two-line layout, so every row lines up. */
function Option({ main, icon, sub, on, color, disabled, compact, onPress }: {
  main?: string; icon?: IconName; sub: string; on: boolean; color: string; disabled?: boolean; compact: boolean; onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="radio" accessibilityState={{ selected: on, disabled: !!disabled }}
      style={[s.pick, { backgroundColor: on ? color : t.background, borderColor: on ? color : t.border, opacity: disabled ? 0.4 : 1 }]}>
      <View style={s.pickMain}>
        {icon ? <Icon name={icon} size={compact ? 16 : 18} color={on ? '#ffffff' : t.text} />
          : <Text style={[s.pickText, compact && { fontSize: 13 }, { color: on ? '#ffffff' : t.text }]}
              numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} maxFontSizeMultiplier={1.2}>{main}</Text>}
      </View>
      <Text style={[s.pickSub, { color: on ? 'rgba(255,255,255,0.9)' : t.muted }]}
        numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} maxFontSizeMultiplier={1.2}>{sub}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  header: { paddingBottom: Spacing.xl, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, overflow: 'hidden' },
  glow: { position: 'absolute', top: -80, right: -60, width: 240, height: 240, borderRadius: 120, backgroundColor: 'rgba(255,255,255,0.08)' },
  wrap: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: Spacing.lg },
  back: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  bigIcon: { width: 54, height: 54, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.16)', borderColor: 'rgba(255,255,255,0.22)', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { color: '#c4b5fd', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  title: { color: '#ffffff', fontSize: 22, lineHeight: 28, fontWeight: '800', letterSpacing: -0.4, marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.lg },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.14)', paddingHorizontal: 12, height: 30, borderRadius: Radius.full },
  chipText: { color: '#ffffff', fontSize: 12.5, fontWeight: '600' },
  dot: { width: 8, height: 8, borderRadius: 4 },

  body: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', padding: Spacing.lg },
  label: { fontSize: 16, fontWeight: '800', marginBottom: Spacing.md },
  modeRow: { flexDirection: 'row', gap: Spacing.sm },
  modeTile: { flex: 1, borderRadius: Radius.lg, padding: Spacing.md, alignItems: 'center', gap: 6, minHeight: 128 },
  tick: { position: 'absolute', top: 6, right: 6, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  modeIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  modeTitle: { fontSize: 14.5, fontWeight: '800' },
  modeTag: { fontSize: 11.5, textAlign: 'center', lineHeight: 15 },
  modeDesc: { fontSize: 13, lineHeight: 19, marginTop: Spacing.md, textAlign: 'center' },

  card: { borderWidth: 1, borderRadius: Radius.xl, padding: Spacing.lg, marginTop: Spacing.xl },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.lg },
  cardIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '800' },
  small: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8, marginBottom: Spacing.sm },
  chipRow: { flexDirection: 'row', gap: Spacing.sm },
  pick: { flex: 1, minWidth: 0, height: 56, borderWidth: 1, borderRadius: Radius.md, paddingHorizontal: 2, alignItems: 'center', justifyContent: 'center', gap: 2 },
  pickMain: { height: 20, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  pickText: { fontSize: 14.5, fontWeight: '800', textAlign: 'center' },

  pickSub: { fontSize: 11, fontWeight: '600', textAlign: 'center', alignSelf: 'stretch' },
  fixed: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, borderWidth: 1, borderRadius: Radius.md, padding: Spacing.md },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, borderWidth: 1, borderRadius: Radius.lg, padding: Spacing.sm, marginTop: Spacing.md },
  stepBtn: { width: 46, height: 46, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  stepValue: { fontSize: 26, fontWeight: '900', fontVariant: ['tabular-nums'] },
  note: { fontSize: 12.5, marginTop: Spacing.md, lineHeight: 18 },

  bar: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, paddingVertical: Spacing.md },
  barInner: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: Spacing.lg, flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  barIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  barTitle: { fontSize: 15, fontWeight: '800' },
  start: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: Radius.full, paddingHorizontal: Spacing.xl, height: 46 },
  startText: { color: '#ffffff', fontSize: 15.5, fontWeight: '800' },
});
