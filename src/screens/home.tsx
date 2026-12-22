import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Pressable } from '@/components/pressable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { ThemeToggle } from '@/components/theme-toggle';
import { TILE, categoryIcon, categoryTile } from '@/components/tile';
import { ErrorState, Logo, Screen } from '@/components/ui';
import { Brand, MaxContentWidth, Radius, Spacing, HeaderTopGap } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { dataConfigured, fetchCatalog, lastConnectionProblem, formatCount, type Catalog } from '@/lib/api';
import { DRILL_COUNT, MODE_LIST, type Mode } from '@/lib/modes';

export default function HomeScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [data, setData] = useState<Catalog | null>(null);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (force = false) => {
    if (!dataConfigured) { setFailed(true); return; }
    try { setData(await fetchCatalog(force)); setFailed(false); } catch { setFailed(true); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const onRefresh = useCallback(async () => { setRefreshing(true); await load(true); setRefreshing(false); }, [load]);

  const loading = !data && !failed;
  const openSubjects = (mode?: Mode) => router.navigate({ pathname: '/subjects', params: { mode: mode || '' } });

  // Quick drill: 10 questions from one of the 20 biggest subjects. Medium level when the subject
  // has enough medium questions, otherwise a mixed set (so it never opens an empty drill).
  const quickDrill = () => {
    const pool = data?.subjects.slice(0, 20) || [];
    if (!pool.length) return;
    const s = pool[Math.floor(Math.random() * pool.length)];
    const difficulty = s.medium >= DRILL_COUNT ? 'medium' : '';
    router.push({ pathname: '/quiz', params: { subjectId: s.id, subjectName: s.name, mode: 'drill', difficulty, count: String(DRILL_COUNT) } });
  };

  return (
    <Screen tab refreshing={refreshing} onRefresh={onRefresh}>
      {/* ── App header ─────────────────────────────────────────────── */}
      <View style={[s.header, { backgroundImage: t.hero, backgroundColor: t.heroBg, borderColor: t.heroBorder, borderWidth: t.dark ? 1 : 0, borderTopWidth: 0 }, { paddingTop: insets.top + HeaderTopGap }]}>
        <View style={[s.headerGlow, { backgroundColor: t.heroGlow }]} pointerEvents="none" />
        <ThemeToggle />
        <View style={s.wrap}>
          <View style={s.headerTop}>
            <Logo size={32} light />
          </View>
          <Text style={s.greet}>Assalam-o-Alaikum</Text>
          <Text style={s.headline}>Ready to practice today?</Text>

          <Pressable onPress={() => openSubjects()} style={s.search} accessibilityRole="search">
            <Icon name="search" size={18} color="#e9d5ff" />
            <Text style={s.searchText}>Find a subject, e.g. General Knowledge</Text>
          </Pressable>

          <View style={s.statsRow}>
            <Stat value={data ? `${formatCount(data.totalMcqs)}+` : '…'} label="MCQs" />
            <Stat value={data ? String(data.subjects.length) : '…'} label="Subjects" />
            <Stat value="100%" label="Free" />
          </View>
        </View>
      </View>

      <View style={s.wrap}>
        {/* ── Quick drill (overlaps the header, like an app) ──────────── */}
        <Pressable onPress={quickDrill} disabled={!data} style={[s.quick, { backgroundColor: t.card, borderColor: t.border }]}>
          <View style={[s.quickIcon, { backgroundColor: 'rgba(234,88,12,0.12)' }]}><Icon name="fire" size={24} color="#ea580c" /></View>
          <View style={{ flex: 1 }}>
            <Text style={[s.quickTitle, { color: t.text }]}>Quick drill</Text>
            <Text style={[s.meta, { color: t.muted }]}>10 questions from a popular subject. Ready?</Text>
          </View>
          <View style={[s.playBtn, !data && { opacity: 0.45 }]}><Icon name="play" size={18} color="#ffffff" /></View>
        </Pressable>

        {failed && !data && (
          <View style={[s.notice, { backgroundColor: t.card, borderColor: t.border }]}>
            {dataConfigured
              ? <ErrorState detail={lastConnectionProblem()} title="You seem to be offline" message="Subjects could not load. Check your internet and try again." onRetry={() => load(true)} />
              : <ErrorState title="Subjects are not available" message={__DEV__ ? 'Add the database settings to .env.local (and to EAS for builds).' : 'Please try again later or update the app.'} />}
          </View>
        )}

        {/* ── Modes ───────────────────────────────────────────────────── */}
        <SectionTitle title="Choose how to practise" />
        <View style={{ gap: Spacing.sm }}>
          {MODE_LIST.map((m) => (
            <Pressable key={m.id} onPress={() => openSubjects(m.id)} android_ripple={{ color: m.soft }}
              style={[s.modeCard, { backgroundColor: t.card, borderColor: t.border }]}>
              <View style={[s.modeIcon, { backgroundColor: m.soft }]}><Icon name={m.icon} size={24} color={m.color} /></View>
              <View style={{ flex: 1 }}>
                <Text style={[s.quickTitle, { color: t.text }]}>{m.title}</Text>
                <Text style={[s.meta, { color: t.muted }]} numberOfLines={2}>{m.description}</Text>
              </View>
              <Icon name="chevron" size={18} color={t.muted} />
            </Pressable>
          ))}
        </View>

        {/* ── Popular subjects ────────────────────────────────────────── */}
        <SectionTitle title="Popular subjects" action="See all" onAction={() => openSubjects()} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.hList}>
        {loading
          ? [0, 1, 2].map((i) => <View key={i} style={[s.card, s.skeleton, { backgroundColor: t.card, borderColor: t.border }]} />)
          : (data?.subjects || []).slice(0, 10).map((sub, i) => {
              const [icon, color] = TILE[i % TILE.length];
              return (
                <Pressable key={sub.id} onPress={() => router.push({ pathname: '/subject/[slug]', params: { slug: sub.slug } })}
                  style={[s.card, { backgroundColor: t.card, borderColor: t.border }]} android_ripple={{ color: 'rgba(124,58,237,0.08)' }}>
                  <View style={[s.tileIcon, { backgroundColor: color }]}><Icon name={icon} size={20} color="#ffffff" /></View>
                  <Text style={[s.cardName, { color: t.text }]} numberOfLines={2}>{sub.name}</Text>
                  <Text style={[s.meta, { color: t.muted }]} numberOfLines={1}>{formatCount(sub.total)} MCQs · {sub.categoryName}</Text>
                </Pressable>
              );
            })}
      </ScrollView>

      <View style={s.wrap}>
        {/* ── Categories ──────────────────────────────────────────────── */}
        <SectionTitle title="Top categories" action="See all" onAction={() => openSubjects()} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.hList}>
        {loading
          ? [0, 1, 2].map((i) => <View key={i} style={[s.card, s.skeleton, { backgroundColor: t.card, borderColor: t.border }]} />)
          : (data?.categories || []).slice(0, 10).map((c, i) => {
              return (
                <Pressable key={c.id} onPress={() => router.push({ pathname: '/category/[slug]', params: { slug: c.slug } })}
                  style={[s.card, { backgroundColor: t.card, borderColor: t.border }]} android_ripple={{ color: 'rgba(124,58,237,0.08)' }}>
                  <View style={[s.tileIcon, categoryTile(i)]}><Icon name={categoryIcon(c.name)} size={20} color="#ffffff" /></View>
                  <Text style={[s.cardName, { color: t.text }]} numberOfLines={2}>{c.name}</Text>
                  <Text style={[s.meta, { color: t.muted }]}>{formatCount(c.total)} MCQs · {c.subjects.length} subjects</Text>
                </Pressable>
              );
            })}
      </ScrollView>

      <View style={s.wrap}>
        <Text style={[s.footnote, { color: t.muted }]}>
          Independent platform, not affiliated with FPSC, PPSC, NTS or any government body.
        </Text>
      </View>
    </Screen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={s.stat}>
      <Text style={s.statValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} maxFontSizeMultiplier={1.2}>{value}</Text>
      <Text style={s.statLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} maxFontSizeMultiplier={1.2}>{label}</Text>
    </View>
  );
}

function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const t = useTheme();
  return (
    <View style={s.sectionTitle}>
      <Text style={[s.sectionText, { color: t.text }]}>{title}</Text>
      {action && <Pressable onPress={onAction} hitSlop={10}><Text style={s.sectionAction}>{action}</Text></Pressable>}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: Spacing.lg },
  header: {
    paddingBottom: Spacing.xxxl + Spacing.lg,
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden',
  },
  headerGlow: { position: 'absolute', top: -70, right: -50, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.08)' },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 40, paddingRight: 48, marginBottom: Spacing.lg },
  roundBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  greet: { color: '#ddd6fe', fontSize: 14, fontWeight: '600' },
  headline: { color: '#ffffff', fontSize: 24, fontWeight: '800', letterSpacing: -0.4, marginTop: 2 },
  search: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.lg,
    backgroundColor: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.2)', borderWidth: 1,
    borderRadius: Radius.md, paddingHorizontal: Spacing.md, height: 46,
  },
  searchText: { color: '#e9d5ff', fontSize: 14.5 },
  statsRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.lg },
  stat: { flex: 1, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: Radius.sm, paddingVertical: Spacing.sm, alignItems: 'center' },
  statValue: { color: '#ffffff', fontSize: 16, fontWeight: '800' },
  statLabel: { color: '#ddd6fe', fontSize: 11, marginTop: 1 },
  quick: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginTop: -Spacing.xxxl, zIndex: 2,
    borderRadius: Radius.xl, borderWidth: 1, padding: Spacing.lg, boxShadow: '0 6px 18px rgba(30,58,95,0.10)',
  },
  quickIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  quickTitle: { fontSize: 16, fontWeight: '800' },
  playBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#ea580c', alignItems: 'center', justifyContent: 'center' },
  notice: { marginTop: Spacing.lg, borderWidth: 1, borderRadius: Radius.lg, padding: Spacing.lg },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.xxl, marginBottom: Spacing.md },
  sectionText: { fontSize: 18, fontWeight: '800', letterSpacing: -0.2 },
  sectionAction: { color: Brand.purple, fontSize: 13.5, fontWeight: '700' },
  modeCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, overflow: 'hidden' },
  modeIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  hList: { paddingHorizontal: Spacing.lg, gap: Spacing.md },
  card: { width: 160, borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, gap: Spacing.sm, overflow: 'hidden' },
  tileIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardName: { fontSize: 14, fontWeight: '700', lineHeight: 19, minHeight: 38 },
  meta: { fontSize: 12, marginTop: 1 },
  skeleton: { height: 132, opacity: 0.6 },
  footnote: { fontSize: 11.5, textAlign: 'center', lineHeight: 17, marginTop: Spacing.xxl },
});
