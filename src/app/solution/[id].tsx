import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, Share, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IdeaGrid, ProblemBlock, RelatedServices, RoomExamples, SolutionPlanner } from '@/components/solutions/SolutionSections';
import { FAQAccordion } from '@/components/services/FAQAccordion';
import { SectionBlock } from '@/components/serviceDetail/ServiceSections';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { HeartButton } from '@/components/ui/HeartButton';
import { Pressable } from '@/components/ui/Pressable';
import { solutionById } from '@/content/solutions';
import { useAsync } from '@/hooks/useAsync';
import { useFavorites } from '@/hooks/useFavorites';
import { categoryService } from '@/services/categoryService';
import { briefStore } from '@/state/briefStore';
import { solutionStore, useSolutionSelection } from '@/state/solutionStore';
import { colors, radius, screenGutter, shadow } from '@/theme';
import { solutionToBriefPatch } from '@/utils/solutionBrief';

const BAND_H = 200;

/**
 * One need-based solution as a page: the problem, the practical ideas, how it looks room by room with real designs, the
 * Velora services that carry it out, and a planner that turns the customer's choices into one request. Everything is driven
 * by `content/solutions`. There is no professional to browse or contact: Velora reviews the request and assigns one.
 */
export default function SolutionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { isSaved, toggle } = useFavorites();
  const categories = useAsync(categoryService.list);
  const solution = solutionById(id);
  const selection = useSolutionSelection(id ?? '');
  const scroll = useRef<ScrollViewInstance>(null);
  const [planY, setPlanY] = useState(0);

  if (!solution) {
    return (
      <View style={[styles.root, styles.pad, { paddingTop: insets.top + 24 }]}>
        <AppText variant="h2">Solution not found</AppText>
        <Button label="Back to Home" onPress={() => router.replace('/')} />
      </View>
    );
  }

  const goPlan = () => scroll.current?.scrollTo({ y: Math.max(0, planY - 12), animated: true });
  const apply = () => {
    briefStore.patch('full-home', solutionToBriefPatch(solution, briefStore.get('full-home'), solutionStore.get(solution.id)));
    router.push({ pathname: '/request/new', params: { service: 'full-home' } });
  };
  const share = async () => {
    try {
      await Share.share({ message: `${solution.title}: ${solution.description}` });
    } catch {
      // Sharing is a convenience; nothing to recover if it is cancelled or unavailable.
    }
  };
  const saveId = `solution-${solution.id}`;

  return (
    <View style={styles.root}>
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: insets.bottom + 32 }} showsVerticalScrollIndicator={false}>
        <View style={{ height: BAND_H, backgroundColor: solution.tint }}>
          <View style={styles.bigIcon}>
            <Feather name={solution.icon} size={64} color={colors.forest} />
          </View>
          <Pressable
            style={[styles.round, styles.back, { top: insets.top + 8 }]}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Feather name="arrow-left" size={20} color={colors.ink} />
          </Pressable>
          <View style={[styles.actions, { top: insets.top + 8 }]}>
            <Pressable style={styles.round} onPress={share} accessibilityRole="button" accessibilityLabel={`Share ${solution.title}`}>
              <Feather name="share-2" size={18} color={colors.ink} />
            </Pressable>
            <HeartButton saved={isSaved(saveId)} onToggle={() => toggle(saveId)} />
          </View>
        </View>

        <View style={styles.hero}>
          <AppText variant="eyebrow" color={colors.clay}>
            {solution.category} · Make more of your home
          </AppText>
          <AppText variant="display" accessibilityRole="header">
            {solution.title}
          </AppText>
          <AppText variant="body" color={colors.inkSoft}>
            {solution.description}
          </AppText>
          {solution.headline ? <AppText variant="h3">{solution.headline}</AppText> : null}
          {solution.benefits.map((b) => (
            <View key={b} style={styles.benefit}>
              <Feather name="check" size={14} color={colors.forest} style={styles.tick} />
              <AppText variant="caption" color={colors.inkSoft} style={styles.flex}>
                {b}
              </AppText>
            </View>
          ))}
          <Button label="Plan This Improvement" onPress={goPlan} />
          <AppText variant="caption" color={colors.inkMuted}>
            {isSaved(saveId) ? 'Saved to My Inspirations.' : 'Tap the heart to save this to My Inspirations.'}
          </AppText>
        </View>

        <SectionBlock eyebrow="Why this matters" title={solution.problem.title}>
          <ProblemBlock solution={solution} />
        </SectionBlock>

        <SectionBlock eyebrow="Practical solutions" title={solution.ideasTitle ?? 'Ideas that help'}>
          <IdeaGrid solution={solution} />
        </SectionBlock>

        <SectionBlock eyebrow="By room" title="See how these ideas work in your home">
          <RoomExamples solution={solution} categories={categories.data ?? []} attached={selection.designs} />
        </SectionBlock>

        <SectionBlock eyebrow="Velora services" title="How Velora can help">
          <RelatedServices solution={solution} categories={categories.data ?? []} />
        </SectionBlock>

        <View onLayout={(e) => setPlanY(e.nativeEvent.layout.y)}>
          <SectionBlock eyebrow="Plan this improvement" title="Tell us what you want to change">
            <SolutionPlanner solution={solution} selection={selection} onApply={apply} />
          </SectionBlock>
        </View>

        <SectionBlock title="Questions people ask">
          <FAQAccordion items={solution.faqs} />
        </SectionBlock>

        <View style={styles.closing}>
          <AppText variant="h3">Ready to make more of your home?</AppText>
          <AppText variant="caption" color={colors.inkSoft}>
            Tell Velora what you want to improve, share your inspirations and let us help plan the next steps.
          </AppText>
          <Button label="Plan This Improvement with Velora" onPress={goPlan} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  pad: { paddingHorizontal: screenGutter, gap: 8 },
  bigIcon: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  round: { width: 44, height: 44, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  back: { position: 'absolute', left: screenGutter },
  actions: { position: 'absolute', right: screenGutter, flexDirection: 'row', gap: 8, alignItems: 'center' },
  hero: { gap: 8, padding: screenGutter, paddingTop: 20 },
  benefit: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  tick: { marginTop: 2 },
  closing: { gap: 8, margin: screenGutter, padding: 16, borderRadius: radius.lg, backgroundColor: colors.forestSoft, ...shadow.card },
});
