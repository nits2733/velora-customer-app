import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SavedCard } from '@/components/saved/SavedCard';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Pressable } from '@/components/ui/Pressable';
import { resolveSaved, sectionsOf, savedKindLabel, type SavedEntry, type SavedKind } from '@/content/saved';
import { strings } from '@/content/strings';
import { useCategories } from '@/hooks/useCategories';
import { useFavorites } from '@/hooks/useFavorites';
import { useSavedDesigns } from '@/hooks/useSavedDesigns';
import { useServices } from '@/hooks/useServices';
import { colors, radius, screenGutter } from '@/theme';

const GAP = 12;
const ALL = 'all';

/** Everything the customer has hearted, in one place: grouped by what it is, designs grouped again by room, newest first. */
export default function SavedScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { keys, toggle } = useFavorites();
  const categories = useCategories();
  const { services } = useServices(categories.data);
  const [kind, setKind] = useState<SavedKind | typeof ALL>(ALL);
  const t = strings.saved;

  const live = useSavedDesigns(keys);
  const entries = useMemo(() => keys.flatMap((k) => live.get(k) ?? resolveSaved(k, services) ?? []), [keys, services, live]);
  const sections = useMemo(() => sectionsOf(entries), [entries]);
  const shown = kind === ALL ? sections : sections.filter((s) => s.kind === kind);
  // A chip for a kind that has just become empty would show nothing, so fall back to All.
  const activeKind = kind === ALL || sections.some((s) => s.kind === kind) ? kind : ALL;
  const cardW = Math.floor((Math.min(width, 1100) - screenGutter * 2 - GAP) / 2);

  const open = (e: SavedEntry) => router.push({ pathname: e.path, params: { id: e.id } });
  const back = () => (router.canGoBack() ? router.back() : router.replace('/profile'));

  return (
    <View style={styles.root}>
      <View style={[styles.bar, { paddingTop: insets.top + 6 }]}>
        <Pressable style={styles.back} onPress={back} accessibilityRole="button" accessibilityLabel={strings.detail.back}>
          <Feather name="arrow-left" size={22} color={colors.ink} />
        </Pressable>
        <View style={styles.titles}>
          <AppText variant="h1" accessibilityRole="header">
            {t.title}
          </AppText>
          {entries.length ? (
            <AppText variant="caption" color={colors.inkSoft}>
              {t.count(entries.length)}
            </AppText>
          ) : null}
        </View>
      </View>

      {entries.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Feather name="heart" size={24} color={colors.forest} />
          </View>
          <AppText variant="h3" style={styles.center} accessibilityRole="header">
            {t.emptyTitle}
          </AppText>
          <AppText variant="body" color={colors.inkSoft} style={styles.center}>
            {t.emptyBody}
          </AppText>
          <Button label={t.explore} onPress={() => router.push('/explore')} style={styles.emptyBtn} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 40, gap: 22 }} showsVerticalScrollIndicator={false}>
          {sections.length > 1 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} accessibilityRole="tablist">
              <Chip label={`${t.all} · ${entries.length}`} selected={activeKind === ALL} onPress={() => setKind(ALL)} />
              {sections.map((s) => (
                <Chip key={s.kind} label={`${s.title} · ${s.entries.length}`} selected={activeKind === s.kind} onPress={() => setKind(s.kind)} />
              ))}
            </ScrollView>
          ) : null}

          {(activeKind === ALL ? sections : shown).map((section) => (
            <View key={section.kind} style={styles.section}>
              <AppText variant="h2" accessibilityRole="header">
                {savedKindLabel[section.kind]}
              </AppText>
              {groupsOf(section.entries).map((g) => (
                <View key={g.name || 'all'} style={styles.group}>
                  {g.name ? (
                    <AppText variant="eyebrow" color={colors.clay}>
                      {g.name.toUpperCase()}
                    </AppText>
                  ) : null}
                  <View style={styles.grid}>
                    {g.entries.map((e) => (
                      <SavedCard key={e.key} entry={e} width={cardW} onOpen={open} onRemove={toggle} />
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

/** Splits a section's entries by their sub-heading (the room, for designs), keeping order. Kinds without one stay in a single group. */
function groupsOf(entries: SavedEntry[]) {
  const out: { name: string; entries: SavedEntry[] }[] = [];
  for (const e of entries) {
    const g = out.find((x) => x.name === e.group);
    if (g) g.entries.push(e);
    else out.push({ name: e.group, entries: [e] });
  }
  return out;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: screenGutter, paddingBottom: 12 },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginLeft: -10 },
  titles: { flex: 1 },
  chips: { paddingHorizontal: screenGutter, gap: 8 },
  section: { paddingHorizontal: screenGutter, gap: 12, alignSelf: 'center', width: '100%', maxWidth: 1100 },
  group: { gap: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  empty: { marginHorizontal: screenGutter, marginTop: 40, padding: 24, gap: 10, alignItems: 'center', borderRadius: radius.xl, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  emptyIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.forestSoft },
  emptyBtn: { alignSelf: 'stretch', marginTop: 6 },
  center: { textAlign: 'center' },
});
