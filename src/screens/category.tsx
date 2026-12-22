import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { Pressable } from '@/components/pressable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemeToggle } from '@/components/theme-toggle';
import { Icon } from '@/components/icon';
import { ErrorState, goBack } from '@/components/ui';
import { useTabBarSpace } from '@/components/tab-stack';
import { TILE, categoryIcon, categoryTile } from '@/components/tile';
import { Brand, MaxContentWidth, Radius, Spacing, HeaderTopGap } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { fetchCatalog, formatCount, lastConnectionProblem, type Category } from '@/lib/api';

export default function CategoryScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const tabSpace = useTabBarSpace();
  const { slug, mode } = useLocalSearchParams<{ slug: string; mode?: string }>();
  const [cat, setCat] = useState<Category | null | undefined>(undefined);
  const [catIndex, setCatIndex] = useState(0); // position in the catalogue = same colour as its tile
  const [offline, setOffline] = useState(false);
  const [query, setQuery] = useState('');
  const q = useDeferredValue(query.trim().toLowerCase());

  const load = useCallback(() => {
    setCat(undefined); setOffline(false);
    fetchCatalog().then((c) => {
      const i = c.categories.findIndex((x) => x.slug === slug);
      setCatIndex(Math.max(0, i));
      setCat(i >= 0 ? c.categories[i] : null);
    }).catch(() => { setOffline(true); setCat(null); });
  }, [slug]);
  useEffect(() => { load(); }, [load]);

  const subjects = useMemo(() => {
    const all = cat?.subjects || [];
    return q ? all.filter((x) => x.name.toLowerCase().includes(q)) : all;
  }, [cat, q]);

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Gradient header, same look as the Subjects tab */}
      <View style={[s.header, { backgroundImage: t.hero, backgroundColor: t.heroBg, borderColor: t.heroBorder, borderWidth: t.dark ? 1 : 0, borderTopWidth: 0 }, { paddingTop: insets.top + HeaderTopGap }]}>
        <View style={[s.glow, { backgroundColor: t.heroGlow }]} pointerEvents="none" />
        <ThemeToggle />
        <View style={s.wrap}>
          <Pressable onPress={goBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Go back" style={s.back}>
            <Icon name="back" size={20} color="#ffffff" />
          </Pressable>

          <View style={s.titleRow}>
            <View style={[s.bigIcon, cat ? categoryTile(catIndex) : null]}><Icon name={cat ? categoryIcon(cat.name) : 'category'} size={28} color="#ffffff" /></View>
            <View style={{ flex: 1 }}>
              <Text style={s.eyebrow}>CATEGORY</Text>
              <Text style={s.title} numberOfLines={3}>{cat?.name || (cat === undefined ? 'Loading…' : 'Category')}</Text>
            </View>
          </View>

          {cat && (
            <View style={s.chips}>
              <View style={s.chip}><Icon name="book" size={14} color="#e9d5ff" /><Text style={s.chipText}>{cat.subjects.length} subjects</Text></View>
              <View style={s.chip}><Icon name="quiz" size={14} color="#e9d5ff" /><Text style={s.chipText}>{formatCount(cat.total)} MCQs</Text></View>
            </View>
          )}

          {cat && cat.subjects.length > 6 && (
            <View style={s.search}>
              <Icon name="search" size={18} color="#e9d5ff" />
              <TextInput value={query} onChangeText={setQuery} placeholder="Search in this category" placeholderTextColor="#ddd6fe"
                style={s.input} returnKeyType="search" autoCorrect={false} autoCapitalize="none" />
              {!!query && <Pressable onPress={() => setQuery('')} hitSlop={10}><Icon name="close" size={18} color="#ffffff" /></Pressable>}
            </View>
          )}
        </View>
      </View>

      <FlatList
        data={subjects}
        keyExtractor={(x) => x.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[s.list, { paddingBottom: tabSpace + Spacing.xl }]}
        initialNumToRender={14}
        ListEmptyComponent={cat === undefined
          ? <ActivityIndicator color={Brand.purple} style={{ marginTop: Spacing.xxxl }} />
          : offline
            ? <ErrorState detail={lastConnectionProblem()} title="You seem to be offline" onRetry={load} />
            : cat === null
              ? <ErrorState title="Category not found" message="It may have been renamed. Find it again from the Subjects tab." icon="search" />
              : <View style={s.empty}><Icon name="search" size={30} color={t.muted} /><Text style={{ color: t.body, textAlign: 'center' }}>{`No subject found for "${query}".`}</Text></View>}
        renderItem={({ item, index }) => {
          const [icon, color] = TILE[index % TILE.length];
          return (
            <Pressable onPress={() => router.push({ pathname: '/subject/[slug]', params: mode ? { slug: item.slug, mode } : { slug: item.slug } })}
              android_ripple={{ color: 'rgba(124,58,237,0.08)' }} style={[s.row, { backgroundColor: t.card, borderColor: t.border }]}>
              <View style={[s.icon, { backgroundColor: color }]}><Icon name={icon} size={20} color="#ffffff" /></View>
              <View style={{ flex: 1 }}>
                <Text style={[s.name, { color: t.text }]} numberOfLines={2}>{item.name}</Text>
                <Text style={{ color: t.muted, fontSize: 12.5, marginTop: 2 }}>{formatCount(item.total)} MCQs</Text>
              </View>
              <View style={[s.play, { backgroundColor: t.chip }]}><Icon name="play" size={16} color={Brand.purple} /></View>
            </Pressable>
          );
        }}
      />
    </View>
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
  search: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.md,
    backgroundColor: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.2)', borderWidth: 1,
    borderRadius: Radius.md, paddingHorizontal: Spacing.md, height: 46,
  },
  input: { flex: 1, color: '#ffffff', fontSize: 15, paddingVertical: 0 },
  list: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', padding: Spacing.lg, gap: Spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, overflow: 'hidden' },
  icon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 15, fontWeight: '700' },
  play: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.xxxl, paddingHorizontal: Spacing.xl },
});
