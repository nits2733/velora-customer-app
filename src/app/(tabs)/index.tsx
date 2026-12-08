import { router } from 'expo-router';
import { useMemo } from 'react';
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
import { useRevealScroll } from '@/components/motion/Reveal';
import { ErrorState } from '@/components/ui/ErrorState';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useAsync } from '@/hooks/useAsync';
import { useTopPad } from '@/hooks/useTopPad';
import { categoryService } from '@/services/categoryService';
import { useSession } from '@/session/useSession';
import { SolutionsSection } from '@/components/solutions/SolutionsSection';
import { colors } from '@/theme';

const goExplore = () => router.push('/explore');
const goFindStyle = () => router.push('/aesthetic/find');
const goServices = () => router.push('/services');

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useSession();
  const firstName = user?.fullName?.trim().split(/s+/)[0];
  const tabBarSpace = useTabBarSpace();
  const categories = useAsync(categoryService.list);
  const reveal = useRevealScroll();

  const { rooms, services } = useMemo(() => {
    const all = categories.data ?? [];
    return {
      rooms: all.filter((c) => c.serviceGroup === 'HOME_PROJECT'),
      services: all.filter((c) => c.serviceGroup === 'INDIVIDUAL_SERVICE'),
    };
  }, [categories.data]);

  const loading = categories.loading && !categories.data;
  const failed = categories.error && !categories.data;
  const topPad = useTopPad();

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
              onRefresh={categories.refresh}
              tintColor={colors.forest}
              progressViewOffset={insets.top}
            />
          }
        >
          <View style={styles.top}>
            <HomeHeader firstName={firstName} />
            <SearchBar />
            <OfferBanner />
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

          <Section>
            <SectionHeader
              title="Fresh Inspiration"
              subtitle="Designs to save and reuse in your own home"
              actionLabel="More Designs"
              onAction={goExplore}
            />
            <FreshInspiration />
          </Section>

          <Section stagger>
            <HowItWorks />
          </Section>

          <Section>
            <CtaCard />
          </Section>
        </Animated.ScrollView>
      </reveal.Provider>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  top: { gap: 14 },
});
