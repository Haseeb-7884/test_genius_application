import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { ErrorState } from '@/components/ui';
import { useTabBarSpace } from '@/components/tab-stack';
import { TILE } from '@/components/tile';
import { Brand, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { fetchCatalog, formatCount, type Category } from '@/lib/api';

export default function CategoryScreen() {
  const t = useTheme();
  const tabSpace = useTabBarSpace();
  const { slug, mode } = useLocalSearchParams<{ slug: string; mode?: string }>();
  const [cat, setCat] = useState<Category | null | undefined>(undefined);
  const [offline, setOffline] = useState(false);

  const load = useCallback(() => {
    setCat(undefined); setOffline(false);
    fetchCatalog().then((c) => setCat(c.categories.find((x) => x.slug === slug) || null)).catch(() => { setOffline(true); setCat(null); });
  }, [slug]);
  useEffect(() => { load(); }, [load]);

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <Stack.Screen options={{ title: cat?.name || 'Category' }} />
      <FlatList
        data={cat?.subjects || []}
        keyExtractor={(s) => s.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[s.list, { paddingBottom: tabSpace + Spacing.xl }]}
        initialNumToRender={14}
        ListHeaderComponent={cat ? (
          <View style={[s.head, { backgroundColor: t.card, borderColor: t.border }]}>
            <Text style={[s.headTitle, { color: t.text }]}>{cat.name}</Text>
            <Text style={{ color: t.muted, fontSize: 13 }}>{cat.subjects.length} subjects · {formatCount(cat.total)} MCQs</Text>
          </View>
        ) : undefined}
        ListEmptyComponent={cat === undefined
          ? <ActivityIndicator color={Brand.purple} style={{ marginTop: Spacing.xxxl }} />
          : offline
            ? <ErrorState title="You seem to be offline" onRetry={load} />
            : <ErrorState title="Category not found" message="It may have been renamed. Find it again from the Subjects tab." icon="search" />}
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
              <Icon name="play" size={18} color={Brand.purple} />
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  list: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', padding: Spacing.lg, gap: Spacing.sm },
  head: { borderWidth: 1, borderRadius: Radius.lg, padding: Spacing.lg, marginBottom: Spacing.sm, gap: 2 },
  headTitle: { fontSize: 20, fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, overflow: 'hidden' },
  icon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 15, fontWeight: '700' },
});
