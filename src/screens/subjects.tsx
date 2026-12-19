import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Platform, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { ErrorState } from '@/components/ui';
import { Brand, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { dataConfigured, fetchCatalog, formatCount, type Catalog, type Category, type Subject } from '@/lib/api';
import { MODES, type Mode } from '@/lib/modes';
import { TILE } from '@/components/tile';

type Row = { kind: 'category'; item: Category; index: number } | { kind: 'subject'; item: Subject; index: number };

export default function SubjectsScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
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
      {/* Header with search stays fixed while the list scrolls. */}
      <View style={[s.header, { paddingTop: insets.top + Spacing.md }]}>
        <View style={s.wrap}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
            <Text style={[s.title, { flex: 1 }]} numberOfLines={1}>{mode ? `${MODES[mode].title}: pick a subject` : 'Subjects'}</Text>
            {mode && (
              <Pressable onPress={() => router.setParams({ mode: '' })} hitSlop={10} accessibilityLabel="Show all modes">
                <Icon name="close" size={20} color="#ffffff" />
              </Pressable>
            )}
          </View>
          <Text style={s.sub}>{data ? `${data.subjects.length} subjects · ${formatCount(data.totalMcqs)}+ MCQs` : 'Loading subjects…'}</Text>
          <View style={s.search}>
            <Icon name="search" size={18} color="#e9d5ff" />
            <TextInput
              value={query} onChangeText={setQuery} placeholder="Search subjects" placeholderTextColor="#ddd6fe"
              style={s.input} returnKeyType="search" autoCorrect={false} autoCapitalize="none" clearButtonMode="never"
            />
            {!!query && <Pressable onPress={() => setQuery('')} hitSlop={10}><Icon name="close" size={18} color="#ffffff" /></Pressable>}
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
        ListHeaderComponent={q && data ? <Text style={[s.resultLabel, { color: t.muted }]}>{rows.length ? `${rows.length} matching subject${rows.length > 1 ? 's' : ''}` : ''}</Text> : undefined}
        ListEmptyComponent={
          !data && !failed ? <ActivityIndicator color={Brand.purple} style={{ marginTop: Spacing.xxxl }} />
            : failed
              ? <ErrorState title="You seem to be offline" message="Subjects could not load. Check your internet and try again." onRetry={() => load(true)} />
              : <View style={s.empty}>
                  <Icon name="search" size={30} color={t.muted} />
                  <Text style={{ color: t.body, textAlign: 'center' }}>{`No subject found for "${query}".`}</Text>
                </View>
        }
        renderItem={({ item: row }) => {
          const [icon, color] = TILE[(row.kind === 'category' ? row.index + 3 : row.index) % TILE.length];
          if (row.kind === 'category') {
            const c = row.item;
            return (
              <Pressable onPress={() => router.push({ pathname: '/category/[slug]', params: mode ? { slug: c.slug, mode } : { slug: c.slug } })}
                android_ripple={{ color: 'rgba(124,58,237,0.08)' }} style={[s.row, { backgroundColor: t.card, borderColor: t.border }]}>
                <View style={[s.icon, { backgroundColor: color }]}><Icon name={icon} size={20} color="#ffffff" /></View>
                <View style={{ flex: 1 }}>
                  <Text style={[s.name, { color: t.text }]} numberOfLines={2}>{c.name}</Text>
                  <Text style={[s.meta, { color: t.muted }]}>{c.subjects.length} subjects · {formatCount(c.total)} MCQs</Text>
                </View>
                <Icon name="chevron" size={18} color={t.muted} />
              </Pressable>
            );
          }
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
  header: { backgroundImage: Brand.heroGradient, backgroundColor: Brand.navy, paddingBottom: Spacing.lg, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  title: { color: '#ffffff', fontSize: 24, fontWeight: '800', letterSpacing: -0.4 },
  sub: { color: '#ddd6fe', fontSize: 13, marginTop: 2 },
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
