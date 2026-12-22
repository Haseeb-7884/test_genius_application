import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Platform, RefreshControl, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { Pressable } from '@/components/pressable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { ErrorState } from '@/components/ui';
import { ThemeToggle } from '@/components/theme-toggle';
import { Brand, MaxContentWidth, Radius, Spacing, HeaderTopGap } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { dataConfigured, fetchCatalog, lastConnectionProblem, formatCount, type Catalog, type Category, type Subject } from '@/lib/api';
import { MODES, MODE_LIST, type Mode } from '@/lib/modes';
import { TILE, categoryIcon, categoryTile } from '@/components/tile';

type Row = { kind: 'category'; item: Category; index: number } | { kind: 'subject'; item: Subject; index: number };

export default function SubjectsScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const compact = useWindowDimensions().width < 360; // small phones
  const params = useLocalSearchParams<{ mode?: string }>();
  const mode = (params.mode && params.mode in MODES ? params.mode : undefined) as Mode | undefined;

  const [data, setData] = useState<Catalog | null>(null);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const q = useDeferredValue(query.trim().toLowerCase());

  const load = useCallback(async (force = false) => {
    if (!dataConfigured) { setFailed(true); return; }
    try { setData(await fetchCatalog(force)); setFailed(false); } catch { setFailed(true); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const rows: Row[] = useMemo(() => {
    if (!data) return [];
    if (!q) return data.categories.map((item, index) => ({ kind: 'category', item, index }));
    return data.subjects
      .filter((s) => s.name.toLowerCase().includes(q) || s.categoryName.toLowerCase().includes(q))
      .slice(0, 60)
      .map((item, index) => ({ kind: 'subject', item, index }));
  }, [data, q]);

  const bottomPad = Platform.OS === 'ios' ? insets.bottom + 49 + 20 : 20;

  const openSubject = (s: Subject) =>
    router.push({ pathname: '/subject/[slug]', params: mode ? { slug: s.slug, mode } : { slug: s.slug } });

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      {/* Header (fixed while the list scrolls): title, stats, search and mode switch. */}
      <View style={[s.header, { backgroundImage: t.hero, backgroundColor: t.heroBg, borderColor: t.heroBorder, borderWidth: t.dark ? 1 : 0, borderTopWidth: 0 }, { paddingTop: insets.top + HeaderTopGap }]}>
        <View style={[s.glow, { backgroundColor: t.heroGlow }]} pointerEvents="none" />
        <ThemeToggle />
        <View style={s.wrap}>
          <View style={s.titleRow}>
            {/* Shows the chosen mode's icon, so it is clear what Start will open. */}
            <View style={[s.bigIcon, mode && { backgroundColor: '#ffffff' }]}>
              <Icon name={mode ? MODES[mode].icon : 'grid'} size={26} color={mode ? MODES[mode].color : '#ffffff'} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.eyebrow}>{mode ? `${MODES[mode].title.toUpperCase()} MODE` : 'BROWSE'}</Text>
              <Text style={s.title} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} maxFontSizeMultiplier={1.3}>{mode ? 'Pick a subject' : 'All subjects'}</Text>
              <Text style={s.hint} numberOfLines={1}>{mode ? MODES[mode].tagline : 'Choose a category or search'}</Text>
            </View>
          </View>

          <View style={s.chips}>
            <View style={s.chip}><Icon name="book" size={14} color="#e9d5ff" /><Text style={s.chipText} maxFontSizeMultiplier={1.2}>{data ? `${data.subjects.length} subjects` : '…'}</Text></View>
            <View style={s.chip}><Icon name="quiz" size={14} color="#e9d5ff" /><Text style={s.chipText} maxFontSizeMultiplier={1.2}>{data ? `${formatCount(data.totalMcqs)}+ MCQs` : '…'}</Text></View>
          </View>

          <View style={s.search}>
            <Icon name="search" size={18} color="#e9d5ff" />
            <TextInput
              value={query} onChangeText={setQuery} placeholder="Search subjects" placeholderTextColor="#ddd6fe"
              style={s.input} returnKeyType="search" autoCorrect={false} autoCapitalize="none" clearButtonMode="never"
            />
            {!!query && <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityLabel="Clear search"><Icon name="close" size={18} color="#ffffff" /></Pressable>}
          </View>

          {/* Mode switch: the chosen mode opens pre-selected on the subject page. */}
          <View style={s.modes} accessibilityRole="tablist">
            {([['', 'All', 'grid'], ...MODE_LIST.map((m) => [m.id, m.title.replace(' test', ''), m.icon])] as [string, string, IconName][]).map(([id, label, icon]) => {
              const on = (mode || '') === id;
              const color = id ? MODES[id as Mode].color : Brand.purple;
              return (
                <Pressable key={label} onPress={() => router.setParams({ mode: id })} accessibilityRole="tab" accessibilityState={{ selected: on }}
                  style={[s.modeBtn, on && s.modeOn]}>
                  {!compact && <Icon name={icon} size={14} color={on ? color : '#e9d5ff'} />}
                  <Text style={[s.modeText, { color: on ? color : '#ffffff' }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} maxFontSizeMultiplier={1.2}>{label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      <FlatList
        data={rows}
        keyExtractor={(r) => `${r.kind}-${r.item.id}`}
        contentContainerStyle={[s.list, { paddingBottom: bottomPad }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={12}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(true); setRefreshing(false); }} tintColor={Brand.purple} colors={[Brand.purple]} />}
        ListHeaderComponent={data && rows.length ? (
          <Text style={[s.resultLabel, { color: t.muted }]}>
            {q ? `${rows.length} matching subject${rows.length > 1 ? 's' : ''}` : `Browse by category · ${data.categories.length}`}
          </Text>
        ) : undefined}
        ListEmptyComponent={
          !data && !failed ? <ActivityIndicator color={Brand.purple} style={{ marginTop: Spacing.xxxl }} />
            : failed
              ? <ErrorState detail={lastConnectionProblem()} title="You seem to be offline" message="Subjects could not load. Check your internet and try again." onRetry={() => load(true)} />
              : <View style={s.empty}>
                  <Icon name="search" size={30} color={t.muted} />
                  <Text style={{ color: t.body, textAlign: 'center' }}>{`No subject found for "${query}".`}</Text>
                </View>
        }
        renderItem={({ item: row }) => {
          if (row.kind === 'category') {
            const c = row.item;
            return (
              <Pressable onPress={() => router.push({ pathname: '/category/[slug]', params: mode ? { slug: c.slug, mode } : { slug: c.slug } })}
                android_ripple={{ color: 'rgba(124,58,237,0.08)' }} style={[s.row, { backgroundColor: t.card, borderColor: t.border }]}>
                <View style={[s.icon, categoryTile(row.index)]}><Icon name={categoryIcon(c.name)} size={20} color="#ffffff" /></View>
                <View style={{ flex: 1 }}>
                  <Text style={[s.name, { color: t.text }]} numberOfLines={2}>{c.name}</Text>
                  <Text style={[s.meta, { color: t.muted }]}>{c.subjects.length} subjects · {formatCount(c.total)} MCQs</Text>
                </View>
                <Icon name="chevron" size={18} color={t.muted} />
              </Pressable>
            );
          }
          const [icon, color] = TILE[row.index % TILE.length];
          const sub = row.item;
          return (
            <Pressable onPress={() => openSubject(sub)} android_ripple={{ color: 'rgba(124,58,237,0.08)' }}
              style={[s.row, { backgroundColor: t.card, borderColor: t.border }]}>
              <View style={[s.icon, { backgroundColor: color }]}><Icon name={icon} size={20} color="#ffffff" /></View>
              <View style={{ flex: 1 }}>
                <Text style={[s.name, { color: t.text }]} numberOfLines={2}>{sub.name}</Text>
                <Text style={[s.meta, { color: t.muted }]} numberOfLines={1}>{sub.categoryName} · {formatCount(sub.total)} MCQs</Text>
              </View>
              <Icon name="play" size={18} color={Brand.purple} />
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: Spacing.lg },
  header: { paddingBottom: Spacing.lg, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, overflow: 'hidden' },
  glow: { position: 'absolute', top: -80, right: -60, width: 240, height: 240, borderRadius: 120, backgroundColor: 'rgba(255,255,255,0.08)' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingRight: 48 },
  bigIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.16)', borderColor: 'rgba(255,255,255,0.22)', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { color: '#c4b5fd', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  title: { color: '#ffffff', fontSize: 24, lineHeight: 30, fontWeight: '800', letterSpacing: -0.4, marginTop: 1 },
  hint: { color: '#ddd6fe', fontSize: 12.5, marginTop: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.md },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.14)', paddingHorizontal: 12, height: 30, borderRadius: Radius.full },
  chipText: { color: '#ffffff', fontSize: 12.5, fontWeight: '600' },
  modes: { flexDirection: 'row', gap: 6, marginTop: Spacing.md, backgroundColor: 'rgba(15,23,42,0.22)', borderRadius: Radius.full, padding: 4 },
  modeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, height: 34, borderRadius: Radius.full, paddingHorizontal: 4 },
  modeOn: { backgroundColor: '#ffffff' },
  modeText: { fontSize: 12.5, fontWeight: '700' },
  search: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.md,
    backgroundColor: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.2)', borderWidth: 1,
    borderRadius: Radius.md, paddingHorizontal: Spacing.md, height: 46,
  },
  input: { flex: 1, color: '#ffffff', fontSize: 15, paddingVertical: 0 },
  list: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', padding: Spacing.lg, gap: Spacing.sm },
  resultLabel: { fontSize: 12.5, fontWeight: '600', marginBottom: Spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, overflow: 'hidden' },
  icon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 15, fontWeight: '700' },
  meta: { fontSize: 12.5, marginTop: 2 },
  empty: { alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.xxxl, paddingHorizontal: Spacing.xl },
});
