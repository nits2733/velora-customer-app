import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BeforeAfter } from '@/components/home/BeforeAfter';
import { CtaCard } from '@/components/home/CtaCard';
import { FreshInspiration } from '@/components/home/FreshInspiration';
import { HeroCarousel } from '@/components/home/HeroCarousel';
import { HomeHeader } from '@/components/home/HomeHeader';
import { HowItWorks } from '@/components/home/HowItWorks';
import { OfferBanner } from '@/components/home/OfferBanner';
import { RoomGrid } from '@/components/home/RoomGrid';
import { SearchBar } from '@/components/home/SearchBar';
import { ServicesGrid } from '@/components/home/ServicesGrid';
import { StylesCarousel } from '@/components/home/StylesCarousel';
import { useTabBarSpace } from '@/components/layout/FloatingTabBar';
import { Section } from '@/components/layout/Section';
import { FilterSheet } from '@/components/explore/FilterSheet';
import { EntranceFade, StatusBarScrim } from '@/components/motion/HeaderMotion';
import { useRevealScroll } from '@/components/motion/Reveal';
import { ErrorState } from '@/components/ui/ErrorState';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { searchSuggestions } from '@/content/home';
import { useCategories, useInvalidateCatalogue, useRefreshCatalogueOnFocus } from '@/hooks/useCategories';
import { useShowFreshInspiration } from '@/hooks/useExploreApi';
import { useTopPad } from '@/hooks/useTopPad';
import { useSession } from '@/session/useSession';
import { SolutionsSection } from '@/components/solutions/SolutionsSection';
import { colors } from '@/theme';

const goExplore = () => router.push('/explore');
const goFindStyle = () => router.push('/aesthetic/find');
const goServices = () => router.push('/services');

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useSession();
  const firstName = user?.fullName?.trim().split(/\s+/)[0];
  const tabBarSpace = useTabBarSpace();
  const categories = useCategories();
  useRefreshCatalogueOnFocus();
  const invalidateCatalogue = useInvalidateCatalogue();
  const reveal = useRevealScroll();
  const showFresh = useShowFreshInspiration();

  const { rooms, services } = useMemo(() => {
    const all = categories.data ?? [];
    return {
      rooms: all.filter((c) => c.serviceGroup === 'HOME_PROJECT'),
      services: all.filter((c) => c.serviceGroup === 'INDIVIDUAL_SERVICE'),
    };
  }, [categories.data]);

  const loading = categories.loading && !categories.data;
  const failed = categories.error && !categories.data;
  // Status-bar inset plus a little extra, so the header never sits right against the phone's clock and battery.
  const topPad = useTopPad(16);
  const [filtersOpen, setFiltersOpen] = useState(false);
  // The filter sheet opens right here. Home has no gallery to narrow, so "Show results" carries the choice to Explore, where the designs are.
  const showResults = (v: { style: string | null; tag: string | null }) =>
    router.push({ pathname: '/explore', params: { style: v.style ?? '', tag: v.tag ?? '', apply: String(Date.now()) } });

  return (
    <View style={styles.root}>
      <reveal.Provider value={reveal.value}>
        <Animated.ScrollView
          onScroll={reveal.onScroll}
          onLayout={reveal.onLayout}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingTop: topPad, paddingBottom: tabBarSpace + 28 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={categories.refreshing}
              onRefresh={() => void Promise.all([categories.refresh(), invalidateCatalogue()])}
              tintColor={colors.forest}
              progressViewOffset={insets.top}
            />
          }
        >
          <View style={styles.top}>
            <HomeHeader firstName={firstName} scrollY={reveal.value.scrollY} />
            <EntranceFade index={3}>
              <SearchBar suggestions={searchSuggestions} placeholder="Search services and ideas" onFilterPress={() => setFiltersOpen(true)} />
            </EntranceFade>
            <EntranceFade index={4}>
              <OfferBanner />
            </EntranceFade>
          </View>

          <Section>
            <HeroCarousel categories={categories.data ?? undefined} />
          </Section>

          <Section stagger>
            <SectionHeader
              title="Popular Services"
              subtitle="Specialised trade services, ready to book"
              actionLabel="View All"
              onAction={goServices}
            />
            {failed ? (
              <ErrorState error={categories.error!} onRetry={categories.reload} />
            ) : (
              <ServicesGrid services={services} loading={loading} />
            )}
          </Section>

          <Section>
            <BeforeAfter />
          </Section>

          <Section>
            <SectionHeader
              title="Explore by Room"
              subtitle="Layouts and ideas for every space"
              actionLabel="View All"
              onAction={goExplore}
            />
            {failed ? (
              <ErrorState error={categories.error!} onRetry={categories.reload} />
            ) : (
              <RoomGrid rooms={rooms} loading={loading} />
            )}
          </Section>

          <Section>
            <SectionHeader
              title="Trending Aesthetics"
              subtitle="Design styles for Indian homes"
              actionLabel="Find My Style"
              onAction={goFindStyle}
            />
            <StylesCarousel />
          </Section>

          <Section>
            <SectionHeader title="Ideas for Every Home" subtitle="Ideas shaped around your home and lifestyle" />
            <SolutionsSection />
          </Section>

          {showFresh ? (
          <Section>
              <SectionHeader
                title="Fresh Inspiration"
                subtitle="Designs to save and reuse in your own home"
                actionLabel="More Designs"
                onAction={goExplore}
              />
              <FreshInspiration />
            </Section>
          ) : null}

          <Section stagger>
            <HowItWorks />
          </Section>

          <Section>
            <CtaCard />
          </Section>
        </Animated.ScrollView>
      </reveal.Provider>
      <StatusBarScrim scrollY={reveal.value.scrollY} height={insets.top} />
      {filtersOpen ? <FilterSheet initial={{ style: null, tag: null }} onApply={showResults} onClose={() => setFiltersOpen(false)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  top: { gap: 14 },
});
