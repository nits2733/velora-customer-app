import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshControl, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated from 'react-native-reanimated';
import { ActiveFilters, type ActiveFilter } from '@/components/explore/ActiveFilters';
import { CategoryChips } from '@/components/explore/CategoryChips';
import { FilterSheet, type SheetValue } from '@/components/explore/FilterSheet';
import { EntryCards, ExploreHeadline } from '@/components/explore/ExploreHero';
import { ExploreCta } from '@/components/explore/ExploreCta';
import { LoadMoreFooter } from '@/components/explore/LoadMoreFooter';
import { MakeoverCards } from '@/components/explore/MakeoverCards';
import { MaterialsSection } from '@/components/explore/MaterialsSection';
import { GallerySkeleton, MasonryGallery } from '@/components/explore/MasonryGallery';
import { ServiceRail } from '@/components/explore/ServiceRail';
import { SortPill } from '@/components/explore/SortPill';
import { StoryCard } from '@/components/explore/StoryCard';
import { Transformations } from '@/components/explore/TransformationCard';
import { TrendingCarousel } from '@/components/explore/TrendingCarousel';
import { WhyGrihvasu } from '@/components/explore/WhyGrihvasu';
import { SearchBar } from '@/components/home/SearchBar';
import { useTabBarSpace } from '@/components/layout/FloatingTabBar';
import { Section } from '@/components/layout/Section';
import { TopBar } from '@/components/layout/TopBar';
import { useRevealScroll } from '@/components/motion/Reveal';
import { openService } from '@/components/services/ServiceCard';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { searchSuggestions } from '@/content/home';
import { servicesFor, type InspirationInput } from '@/content/inspirationServices';
import { FULL_HOME_ID, fullHome } from '@/content/services';
import { useCategories, useRefreshCatalogueOnFocus } from '@/hooks/useCategories';
import { ALL_ROOMS, useExplore } from '@/hooks/useExplore';
import { useServices } from '@/hooks/useServices';
import { useTopPad } from '@/hooks/useTopPad';
import { colors, radius, screenGutter } from '@/theme';
import type { Category } from '@/types/api';
import type { GalleryCard } from '@/utils/exploreFeed';

/** Start loading the next gallery page this far before the gallery's end scrolls into view. */

const openItem = (id: string) => router.push({ pathname: '/item/[id]', params: { id } });
/** A design from the live library has its own page; the bundled ones keep the editorial pages. */
const openCard = (card: GalleryCard) =>
  card.apiId !== null ? router.push({ pathname: '/design/[id]', params: { id: String(card.apiId) } }) : openItem(card.key);

export default function ExploreScreen() {
  const topPad = useTopPad();
  const tabBarSpace = useTabBarSpace();
  const reveal = useRevealScroll();
  const scrollRef = useRef<Animated.ScrollView>(null);
  const categories = useCategories();
  useRefreshCatalogueOnFocus();
  const ex = useExplore(categories.data);
  const {
    q,
    room: roomParam,
    style: styleParam,
    tag: tagParam,
    apply: applyParam,
  } = useLocalSearchParams<{ q?: string; room?: string; style?: string; tag?: string; apply?: string }>();
  const { update: setFilter } = ex;
  useEffect(() => {
    if (typeof q === 'string' && q) setFilter({ query: q });
  }, [q, setFilter]);
  useEffect(() => {
    if (typeof roomParam === 'string' && roomParam) setFilter({ room: roomParam });
  }, [roomParam, setFilter]);
  const [sheetOpen, setSheetOpen] = useState(false);
  // Arriving from the Home filter sheet applies what was chosen there. `apply` changes on every visit so the same choice can be applied again.
  const [seenApply, setSeenApply] = useState<string | undefined>();
  if (typeof applyParam === 'string' && applyParam && applyParam !== seenApply) {
    setSeenApply(applyParam);
    setFilter({ style: styleParam || null, tag: tagParam || null });
  }
  const [materialsOpen, setMaterialsOpen] = useState(false);
  const svc = useServices(categories.data);
  const { setQuery: setServiceQuery } = svc;
  // Typing in the search also looks through the services, so "plumbing" finds the plumbing service and not an empty gallery.
  useEffect(() => setServiceQuery(ex.filters.query), [ex.filters.query, setServiceQuery]);
  const liveNames = useMemo(() => new Map(svc.services.map((x) => [x.name.toLowerCase(), x.name])), [svc.services]);
  /** The live services an idea involves. Names missing from the catalogue are dropped, so nothing here points at a service that does not exist. */
  const involved = useCallback((input: InspirationInput) => servicesFor(input).flatMap((n) => liveNames.get(n) ?? []), [liveNames]);
  const galleryTop = useRef(0);

  const rooms = useMemo<Category[]>(
    () => (categories.data ?? []).filter((c) => c.serviceGroup === 'HOME_PROJECT'),
    [categories.data],
  );
  const chipOptions = useMemo(() => [ALL_ROOMS, ...rooms.map((r) => r.name)], [rooms]);
  const roomsFailed = categories.error && !categories.data;

  const scrollToGallery = useCallback(() => scrollRef.current?.scrollTo({ y: Math.max(galleryTop.current - topPad, 0), animated: true }), [topPad]);
  // After Home's filter sheet applies a choice, show the results it changed once the page has laid out.
  useEffect(() => {
    if (!seenApply) return;
    const t = setTimeout(scrollToGallery, 350);
    return () => clearTimeout(t);
  }, [seenApply, scrollToGallery]);
  // Rooms and materials live above/below the gallery, so applying one jumps to the results it changed.
  const selectRoom = (room: string) => {
    ex.update({ room });
    if (room === ALL_ROOMS) scrollRef.current?.scrollTo({ y: 0, animated: true });
    else scrollToGallery();
  };
  const toggleTag = (tag: string) => {
    const next = ex.filters.tag === tag ? null : tag;
    ex.update({ tag: next });
    if (next) scrollToGallery();
  };
  const seeAll = () => {
    ex.clearAll();
    scrollToGallery();
  };

  const { filters, update } = ex;
  const queryText = filters.query.trim();
  const activeFilters = useMemo<ActiveFilter[]>(() => {
    const list: ActiveFilter[] = [];
    if (filters.room !== ALL_ROOMS) list.push({ key: 'room', label: filters.room, onRemove: () => update({ room: ALL_ROOMS }) });
    if (filters.style) list.push({ key: 'style', label: filters.style, onRemove: () => update({ style: null }) });
    if (filters.tag) list.push({ key: 'tag', label: filters.tag, onRemove: () => update({ tag: null }) });
    if (filters.query.trim()) list.push({ key: 'query', label: `“${filters.query.trim()}”`, onRemove: () => update({ query: '' }) });
    return list;
  }, [filters, update]);

  return (
    <View style={styles.root}>
      <reveal.Provider value={reveal.value}>
        <Animated.ScrollView
          ref={scrollRef}
          onScroll={reveal.onScroll}
          onLayout={reveal.onLayout}
          onContentSizeChange={reveal.onContentSizeChange}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingTop: topPad, paddingBottom: tabBarSpace + 28 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={categories.refreshing} onRefresh={async () => {
                await Promise.all([categories.refresh(), ex.library.refresh()]);
              }} tintColor={colors.forest} />
          }
        >
          <View style={styles.top}>
            <TopBar />
            <ExploreHeadline />
            <SearchBar
              value={ex.filters.query}
              onChangeText={(query) => ex.update({ query })}
              placeholder="Search painting, plumbing, kitchen..."
              suggestions={searchSuggestions}
              filterCount={ex.activeFilterCount}
              onFilterPress={() => setSheetOpen(true)}
              accessibilityLabel="Search services and ideas"
            />
            <EntryCards />
          </View>

          {queryText && (svc.visible.length || svc.showFeatured) ? (
            <Section>
              <SectionHeader eyebrow="Services" title="Matching services" subtitle={`Grihvasu can help with “${queryText}”`} />
              {svc.showFeatured ? (
                <Pressable
                  style={styles.featured}
                  onPress={() => openService(FULL_HOME_ID, 'explore')}
                  accessibilityRole="button"
                  accessibilityLabel={`${fullHome.name}. ${fullHome.tagline}`}
                >
                  <Feather name="home" size={18} color={colors.forest} />
                  <View style={styles.featuredCopy}>
                    <AppText variant="bodyStrong">{fullHome.name}</AppText>
                    <AppText variant="caption" color={colors.inkSoft} numberOfLines={2}>
                      {fullHome.tagline}
                    </AppText>
                  </View>
                  <Feather name="chevron-right" size={18} color={colors.inkMuted} />
                </Pressable>
              ) : null}
              {svc.visible.length ? <ServiceRail services={svc.visible} loading={false} /> : null}
            </Section>
          ) : null}

          {roomsFailed ? (
            <Section>
              <ErrorState error={categories.error!} onRetry={categories.reload} />
            </Section>
          ) : null}

          {!queryText ? (
            <Section>
              <SectionHeader
                eyebrow="Grihvasu services"
                title="What do you need help with?"
                subtitle="Grihvasu assigns the professional and checks the work"
                actionLabel="All services"
                onAction={() => router.push('/services')}
              />
              <ServiceRail services={svc.services} loading={categories.loading && !categories.data} />
            </Section>
          ) : null}

          <Section>
            <StoryCard onOpen={() => openItem('story-sculpted-sanctuary')} />
          </Section>

          <Section>
            <SectionHeader
              eyebrow="Curated moodboards"
              title="Trending This Week"
              subtitle="Style directions with the materials and services behind them"
              actionLabel="See all"
              onAction={seeAll}
            />
            {ex.moodboards.length ? (
              <TrendingCarousel
                items={ex.moodboards}
                onOpen={openItem}
                serviceNames={(m) => involved({ room: m.room, text: `${m.title} ${m.blurb} ${m.materials} ${m.tags.join(' ')}` })}
              />
            ) : (
              <NoMatches onClear={ex.clearAll} compact />
            )}
          </Section>

          <View onLayout={(e: LayoutChangeEvent) => (galleryTop.current = e.nativeEvent.layout.y)}>
            <Section>
              <View style={styles.galleryHead}>
                <View style={styles.galleryTitle}>
                  <AppText variant="eyebrow" color={colors.clay}>
                    Browse by room and style
                  </AppText>
                  <AppText variant="h2" accessibilityRole="header">
                    Ideas for every space
                  </AppText>
                </View>
                <SortPill value={ex.filters.sort} onChange={(sort) => ex.update({ sort })} />
              </View>
              <View style={styles.filters}>
                <CategoryChips options={chipOptions} selected={ex.filters.room} onSelect={selectRoom} />
                <Pressable
                  style={styles.materialsToggle}
                  onPress={() => setMaterialsOpen((o) => !o)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: materialsOpen }}
                  accessibilityLabel={ex.filters.tag ? `Filter by material, ${ex.filters.tag} selected` : 'Filter by material'}
                >
                  <Feather name="layers" size={14} color={colors.forest} />
                  <AppText variant="captionStrong" color={colors.forest} style={styles.materialsLabel}>
                    {ex.filters.tag ? `Material: ${ex.filters.tag}` : 'Filter by material or finish'}
                  </AppText>
                  <Feather name={materialsOpen ? 'chevron-up' : 'chevron-down'} size={14} color={colors.forest} />
                </Pressable>
                {materialsOpen ? <MaterialsSection tag={ex.filters.tag} onToggleTag={toggleTag} /> : null}
                <ActiveFilters filters={activeFilters} onClearAll={ex.clearAll} />
              </View>
              {ex.library.failed ? (
                <LibraryNotice offline={ex.library.offline} onRetry={ex.library.retry} />
              ) : ex.library.loading && !ex.gallery.length ? (
                <GallerySkeleton />
              ) : ex.gallery.length ? (
                <>
                  <MasonryGallery
                    items={ex.gallery}
                    onOpen={openCard}
                    serviceNames={(g) => involved({ room: g.room, text: `${g.title} ${g.subtitle} ${g.tags.join(' ')}` })}
                  />
                  <LoadMoreFooter loading={ex.loadingMore} hasMore={ex.hasMore} total={ex.totalGallery} onLoadMore={ex.loadMore} />
                </>
              ) : (
                <NoMatches onClear={ex.clearAll} />
              )}
            </Section>
          </View>

          <Section>
            <SectionHeader title="Small Space Makeovers" subtitle="Smart layouts for 1BHK, 2BHK and studios" />
            <MakeoverCards onOpen={openItem} serviceNames={(k) => involved({ text: `${k.title} ${k.detail} ${k.focus}` })} />
          </Section>

          <Section>
            <SectionHeader eyebrow="Design ideas" title="Transformation ideas" subtitle="Before-to-after ideas to borrow from" />
            <Transformations onOpen={openItem} serviceNames={(t) => involved({ text: `${t.title} ${t.place} ${t.detail}` })} />
          </Section>

          <Section>
            <SectionHeader eyebrow="Why Grihvasu" title="We take care of the work" />
            <WhyGrihvasu />
          </Section>

          <Section>
            <ExploreCta />
          </Section>
        </Animated.ScrollView>
      </reveal.Provider>

      {sheetOpen ? (
        <FilterSheet
          initial={{ style: ex.filters.style, tag: ex.filters.tag } satisfies SheetValue}
          styleChoices={ex.styleChoices}
          onApply={(v) => ex.update(v)}
          onClose={() => setSheetOpen(false)}
        />
      ) : null}
    </View>
  );
}

/** The live library could not be reached and nothing was fetched earlier. Designs already fetched stay on screen instead of this. */
function LibraryNotice({ offline, onRetry }: { offline: boolean; onRetry: () => void }) {
  return (
    <View style={styles.notice} accessibilityRole="alert">
      <Feather name={offline ? 'wifi-off' : 'alert-circle'} size={16} color={colors.inkSoft} />
      <AppText variant="caption" color={colors.inkSoft} style={styles.noticeText}>
        {offline ? 'You are offline. Designs will load when you are back online.' : 'We could not load the designs right now.'}
      </AppText>
      <Pressable onPress={onRetry} style={styles.noticeBtn} accessibilityRole="button" accessibilityLabel="Try loading the latest designs again">
        <AppText variant="captionStrong" color={colors.forest}>
          Try again
        </AppText>
      </Pressable>
    </View>
  );
}

function NoMatches({ onClear, compact }: { onClear: () => void; compact?: boolean }) {
  return (
    <View style={[styles.empty, compact && styles.emptyCompact]}>
      <AppText variant="bodyStrong">No designs match</AppText>
      <AppText variant="caption" color={colors.inkSoft} style={styles.emptyText}>
        Try a different search or clear your filters.
      </AppText>
      <Button label="Clear filters" onPress={onClear} style={styles.emptyBtn} />
      <Button label="Browse services" variant="quiet" onPress={() => router.push('/services')} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  top: { gap: 14 },
  galleryHead: { paddingHorizontal: screenGutter, marginBottom: 14, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 10 },
  galleryTitle: { flexShrink: 1 },
  filters: { gap: 12, marginBottom: 14 },
  materialsToggle: { alignSelf: 'flex-start', marginHorizontal: screenGutter, minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: colors.forestSoft },
  materialsLabel: { flexShrink: 1 },
  featured: { marginHorizontal: screenGutter, marginBottom: 12, minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.lg, backgroundColor: colors.surface },
  featuredCopy: { flex: 1, gap: 2 },
  empty: { marginHorizontal: screenGutter, padding: 20, borderRadius: radius.lg, backgroundColor: colors.surface, alignItems: 'center', gap: 6 },
  emptyCompact: { padding: 14 },
  emptyText: { textAlign: 'center' },
  emptyBtn: { marginTop: 8, alignSelf: 'stretch' },
  notice: { marginHorizontal: screenGutter, marginBottom: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: radius.md, backgroundColor: colors.surfaceMuted },
  noticeText: { flex: 1 },
  noticeBtn: { minHeight: 44, paddingHorizontal: 8, justifyContent: 'center' },
});
