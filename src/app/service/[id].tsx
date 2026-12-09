import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { InspirationGallery, designsFor } from '@/components/serviceDetail/InspirationGallery';
import { ServiceConfigurator } from '@/components/serviceDetail/ServiceConfigurator';
import { ServiceDesignGallery } from '@/components/serviceDetail/ServiceDesignGallery';
import { ServiceHeroGallery } from '@/components/serviceDetail/ServiceHeroGallery';
import { PricingGuidance, ProjectTimeline, RelatedServices, SafetyNotice, SectionBlock, WhatsIncluded } from '@/components/serviceDetail/ServiceSections';
import { STICKY_CTA_HEIGHT, StickyServiceCTA } from '@/components/serviceDetail/StickyServiceCTA';
import { FAQAccordion } from '@/components/services/FAQAccordion';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import { resolveConfig, routeIdFor } from '@/content/serviceDetails';
import { priorityIds, selectedItems, selectedRooms } from '@/utils/projectBrief';
import { useAsync } from '@/hooks/useAsync';
import { categoryService } from '@/services/categoryService';
import { briefStore, hasProgress, useBrief } from '@/state/briefStore';
import { colors, screenGutter } from '@/theme';
import { firstSentences } from '@/utils/solutionBrief';

/**
 * One page for every service, driven by `content/serviceDetails`. The configurator here writes to the same draft the
 * request form reads, so nothing is asked twice. Pricing is guidance only: Grihvasu's quotation is the only price.
 */
export default function ServiceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const categories = useAsync(categoryService.list);

  const list = useMemo(() => categories.data ?? [], [categories.data]);
  const config = useMemo(() => resolveConfig(id, list), [id, list]);
  const brief = useBrief(config?.key ?? id ?? '');
  const designs = useMemo(
    () => (config ? designsFor(config.inspiration, selectedRooms(config, brief.answers).map((r) => r.label)) : []),
    [config, brief.answers],
  );

  const loading = categories.loading && !categories.data && id !== 'full-home';
  const failed = categories.error && !categories.data && id !== 'full-home';

  if (loading) {
    return (
      <View style={styles.root}>
        <Skeleton height={340} />
        <View style={styles.pad}>
          <Skeleton height={28} width="60%" />
          <Skeleton height={80} />
        </View>
      </View>
    );
  }

  if (failed || !config) {
    return (
      <View style={[styles.root, styles.pad, { paddingTop: insets.top + 24 }]}>
        {failed ? (
          <ErrorState error={categories.error!} onRetry={categories.reload} />
        ) : (
          <>
            <AppText variant="h2">Service not found</AppText>
            <AppText variant="body" color={colors.inkSoft}>
              This service is no longer available.
            </AppText>
            <Button label="Back to Services" onPress={() => router.replace('/services')} />
          </>
        )}
      </View>
    );
  }

  const start = () => router.push({ pathname: '/request/new', params: { service: id } });
  const explore = () =>
    router.push(config.inspiration.rooms.length === 1 ? { pathname: '/explore', params: { room: config.inspiration.rooms[0] } } : '/explore');

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingBottom: STICKY_CTA_HEIGHT + insets.bottom + 24 }} showsVerticalScrollIndicator={false}>
        <ServiceHeroGallery images={config.heroImages} title={config.name} category={config.category} tagline={config.tagline} />

        <View style={styles.pad}>
          <AppText variant="body" color={colors.inkSoft}>
            {firstSentences(config.overview, 2)}
          </AppText>
        </View>

        <WhatsIncluded config={config} />
        {config.safetyNotice ? <SafetyNotice text={config.safetyNotice} /> : null}

        <SectionBlock eyebrow="Your requirements" title="Tell us what you need">
          <View style={styles.pad}>
            <AppText variant="caption" color={colors.inkSoft}>
              Your choices are saved and carried into your request.
            </AppText>
            <ServiceConfigurator config={config} answers={brief.answers} roomWork={brief.roomWork} brief={brief} onAnswer={(q, v) => briefStore.answer(config.key, q, v)} />
          </View>
        </SectionBlock>

        {config.showDesignsWhen && !config.showDesignsWhen(brief.answers) ? null : config.inspiration.designs?.length ? (
          <SectionBlock eyebrow="Design inspiration" title={config.inspirationTitle ?? 'Ideas for this service'}>
            <ServiceDesignGallery
              designs={config.inspiration.designs}
              categories={config.inspiration.categories ?? []}
              priorityItems={[...selectedItems(config, brief.answers).map((i) => i.id), ...priorityIds(config, brief.answers)]}
              selected={brief.designs}
              onToggle={(d) => briefStore.toggleDesign(config.key, d)}
            />
            {brief.designs.length ? (
              <AppText variant="caption" color={colors.forestDeep} style={styles.pad}>
                {brief.designs.length} design{brief.designs.length === 1 ? '' : 's'} will be attached to your request.
              </AppText>
            ) : null}
          </SectionBlock>
        ) : designs.length ? (
          <SectionBlock eyebrow="Design inspiration" title="Ideas for this service">
            <InspirationGallery designs={designs} selected={brief.designs} onToggle={(d) => briefStore.toggleDesign(config.key, d)} />
            {brief.designs.length ? (
              <AppText variant="caption" color={colors.forestDeep} style={styles.pad}>
                {brief.designs.length} design{brief.designs.length === 1 ? '' : 's'} will be attached to your request.
              </AppText>
            ) : null}
          </SectionBlock>
        ) : null}

        <PricingGuidance config={config} />
        <ProjectTimeline />

        {config.faqs.length ? (
          <SectionBlock title="Questions people ask">
            <FAQAccordion items={config.faqs} limit={4} />
          </SectionBlock>
        ) : null}

        <RelatedServices config={config} resolveRoute={(key) => routeIdFor(key, list)} />
      </ScrollView>

      <StickyServiceCTA
        primaryLabel={hasProgress(brief) ? 'Continue your request' : 'Plan your project'}
        onPrimary={start}
        secondaryLabel="Explore designs"
        onSecondary={explore}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  pad: { padding: screenGutter, gap: 12 },
});
