import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SearchBar } from '@/components/home/SearchBar';
import { useTabBarSpace } from '@/components/layout/FloatingTabBar';
import { Section } from '@/components/layout/Section';
import { TopBar } from '@/components/layout/TopBar';
import { useRevealScroll } from '@/components/motion/Reveal';
import { Difference } from '@/components/services/Difference';
import { FAQAccordion } from '@/components/services/FAQAccordion';
import { FeaturedService } from '@/components/services/FeaturedService';
import { ProjectCards } from '@/components/services/ProjectCards';
import { RequestCta } from '@/components/services/RequestCta';
import { openService } from '@/components/services/ServiceCard';
import { ServiceTabs, type ServiceMode } from '@/components/services/ServiceTabs';
import { ServiceGrid } from '@/components/services/ServiceTile';
import { ServicesHero } from '@/components/services/ServicesHero';
import { STICKY_CTA_SPACE, StickyCta } from '@/components/services/StickyCta';
import { SuggestionChips } from '@/components/services/SuggestionChips';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pressable } from '@/components/ui/Pressable';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { copy, faqs } from '@/content/marketing';
import { FULL_HOME_ID, discovery, servicesIntro, type PromoTarget } from '@/content/services';
import { useAsync } from '@/hooks/useAsync';
import { useServices, type ResolvedPromo, type ServiceItem } from '@/hooks/useServices';
import { useTopPad } from '@/hooks/useTopPad';
import { categoryService } from '@/services/categoryService';
import { colors, radius, screenGutter } from '@/theme';
import { track } from '@/utils/analytics';

export default function ServicesScreen() {
  const topPad = useTopPad();
  const tabBarSpace = useTabBarSpace();
  const reveal = useRevealScroll();
  const scrollRef = useRef<Animated.ScrollView>(null);
  const discoveryTop = useRef(0);
  const [mode, setMode] = useState<ServiceMode>('individual');
  const categories = useAsync(categoryService.list);
  const s = useServices(categories.data);
  const { visible } = s;

  const names = useMemo(() => s.services.map((x) => x.name), [s.services]);
  /** One list drives the rotating hint and the shortcut chips, so they always agree. */
  const hints = useMemo(() => names.map((n) => `Search “${n.toLowerCase()}”`), [names]);

  const goTarget = (t: PromoTarget) => {
    if (t.kind === 'home') openService(FULL_HOME_ID);
    else {
      const hit = s.services.find((x) => x.name.toLowerCase() === t.name);
      if (hit) openService(hit.id);
    }
  };
  const openItem = (item: ServiceItem) => {
    track({ name: 'service_opened', id: String(item.id), source: 'services_tile' });
    openService(item.id);
  };
  const startProject = () => {
    track({ name: 'home_project_tapped', source: 'project_card' });
    router.push({ pathname: '/request/new', params: { service: FULL_HOME_ID } });
  };

  const scrollToDiscovery = useCallback(() => {
    scrollRef.current?.scrollTo({ y: Math.max(discoveryTop.current - topPad, 0), animated: true });
  }, [topPad]);
  const showMode = (next: ServiceMode, source: 'bridge' | 'closing_card' | 'sticky') => {
    track({ name: 'browse_services_tapped', source });
    s.setQuery('');
    setMode(next);
    scrollToDiscovery();
  };

  const loading = categories.loading && !categories.data;
  const failed = categories.error && !categories.data;
  const searching = s.query.trim().length > 0;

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
          contentContainerStyle={{ paddingTop: topPad, paddingBottom: tabBarSpace + 28 + STICKY_CTA_SPACE }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={categories.refreshing} onRefresh={categories.refresh} tintColor={colors.forest} />
          }
        >
          <View style={styles.top}>
            <TopBar />
            <ServicesHero
              search={
                <>
                  <SearchBar
                    value={s.query}
                    onChangeText={s.setQuery}
                    placeholder={servicesIntro.search}
                    suggestions={hints}
                    showFilter={false}
                    accessibilityLabel="Search services"
                  />
                  {!s.query ? <SuggestionChips suggestions={names} onPick={s.setQuery} /> : null}
                </>
              }
            />
          </View>

          <View onLayout={(e) => (discoveryTop.current = e.nativeEvent.layout.y)}>
            <Section>
              {failed ? (
                <ErrorState error={categories.error!} onRetry={categories.reload} />
              ) : searching ? (
                <>
                  <SectionHeader title="Matching services" subtitle={`${visible.length} ${visible.length === 1 ? 'service' : 'services'}`} />
                  {s.showFeatured ? (
                    <View style={styles.featured}>
                      <FeaturedService rooms={[]} />
                    </View>
                  ) : null}
                  {visible.length ? (
                    <ServiceGrid items={visible} onOpen={openItem} />
                  ) : (
                    <NoMatches onClear={() => s.setQuery('')} hasFeatured={s.showFeatured} />
                  )}
                </>
              ) : (
                <>
                  <SectionHeader title={discovery.title} subtitle={discovery.subtitle} />
                  <View style={styles.tabs}>
                    <ServiceTabs mode={mode} onChange={setMode} />
                  </View>
                  {!loading ? (
                    <AppText variant="caption" color={colors.inkSoft} style={styles.next}>
                      {mode === 'individual' ? discovery.individualHint : discovery.fullHint}
                    </AppText>
                  ) : null}
                  {loading ? (
                    <View style={styles.skeletons}>
                      {[0, 1, 2, 3].map((i) => (
                        <Skeleton key={i} height={190} style={styles.sk} r={radius.lg} />
                      ))}
                    </View>
                  ) : (
                    <Animated.View key={mode} entering={FadeIn.duration(220)}>
                      {mode === 'individual' ? (
                        <>
                          <ServiceGrid items={visible} onOpen={openItem} />
                          <Pressable
                            style={styles.bridge}
                            onPress={() => showMode('full', 'bridge')}
                            accessibilityRole="button"
                            accessibilityLabel={`${discovery.bridge.title} ${discovery.bridge.cta}`}
                          >
                            <View style={styles.bridgeText}>
                              <AppText variant="bodyStrong">{discovery.bridge.title}</AppText>
                              <AppText variant="caption" color={colors.inkSoft}>
                                {discovery.bridge.body}
                              </AppText>
                            </View>
                            <Feather name="arrow-right" size={18} color={colors.forest} />
                          </Pressable>
                        </>
                      ) : (
                        <>
                          <View style={styles.projectsHead}>
                            <AppText variant="h2" accessibilityRole="header">
                              {discovery.fullTitle}
                            </AppText>
                            <AppText variant="caption" color={colors.inkSoft}>
                              {discovery.fullSubtitle}
                            </AppText>
                          </View>
                          <ProjectCards promos={s.promos} live={names} onOpen={(p: ResolvedPromo) => goTarget(p.target)} onStart={startProject} />
                        </>
                      )}
                    </Animated.View>
                  )}
                </>
              )}
            </Section>
          </View>

          <Section>
            <Difference />
          </Section>

          <Section>
            <SectionHeader title={copy.faqTitle} />
            <FAQAccordion items={faqs} />
          </Section>

          <Section>
            <RequestCta onRequest={() => showMode('individual', 'closing_card')} onProjects={() => showMode('full', 'closing_card')} />
          </Section>
        </Animated.ScrollView>
        <StickyCta scroll={reveal.value} label={copy.stickyCta} onPress={() => showMode('individual', 'sticky')} />
      </reveal.Provider>
    </View>
  );
}

function NoMatches({ onClear, hasFeatured }: { onClear: () => void; hasFeatured: boolean }) {
  return (
    <View style={styles.empty}>
      <Feather name="search" size={20} color={colors.inkSoft} />
      <AppText variant="bodyStrong">No services match</AppText>
      <AppText variant="caption" color={colors.inkSoft} style={styles.emptyText}>
        {hasFeatured ? 'The full home project above may still fit. ' : ''}Try another word or show all services.
      </AppText>
      <Button label="Show all services" onPress={onClear} style={styles.emptyBtn} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  top: { gap: 14 },
  tabs: { marginBottom: 10 },
  next: { marginHorizontal: screenGutter, marginBottom: 14 },
  featured: { marginBottom: 14 },
  projectsHead: { marginHorizontal: screenGutter, marginBottom: 12, gap: 2 },
  skeletons: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginHorizontal: screenGutter },
  sk: { width: '47%' },
  bridge: { marginHorizontal: screenGutter, marginTop: 14, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.lg, backgroundColor: colors.forestSoft, alignSelf: 'center', width: '100%', maxWidth: 1100 },
  bridgeText: { flex: 1, gap: 2 },
  empty: { marginHorizontal: screenGutter, padding: 20, borderRadius: radius.lg, backgroundColor: colors.surface, alignItems: 'center', gap: 6 },
  emptyText: { textAlign: 'center' },
  emptyBtn: { marginTop: 8, alignSelf: 'stretch' },
});
