import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ScrollView, Share, StyleSheet, View, useWindowDimensions, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IdeaGrid, ProblemBlock, RelatedServices, RoomExamples, SolutionPlanner } from '@/components/solutions/SolutionSections';
import { NAV_H, SolutionNav, type NavItem } from '@/components/solutions/SolutionNav';
import { FAQAccordion } from '@/components/services/FAQAccordion';
import { SectionBlock } from '@/components/serviceDetail/ServiceSections';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { HeartButton } from '@/components/ui/HeartButton';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { solutionById } from '@/content/solutions';
import { useAsync } from '@/hooks/useAsync';
import { useFavorites } from '@/hooks/useFavorites';
import { categoryService } from '@/services/categoryService';
import { briefStore } from '@/state/briefStore';
import { solutionStore, useSolutionSelection } from '@/state/solutionStore';
import { colors, radius, screenGutter, shadow } from '@/theme';
import { solutionToBriefPatch } from '@/utils/solutionBrief';

const HERO_H = 230;
const TOAST_MS = 2400;

/** Records where a section starts, so the section links can scroll to it and know which one is on screen. */
function Anchor({ id, place, style, children }: { id: string; place: (id: string, y: number) => void; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return (
    <View
      style={style}
      onLayout={(e: LayoutChangeEvent) => {
        place(id, e.nativeEvent.layout.y);
      }}
    >
      {children}
    </View>
  );
}

const SECTIONS: NavItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'why', label: 'Why it matters' },
  { id: 'solutions', label: 'Solutions' },
  { id: 'rooms', label: 'By room' },
  { id: 'services', label: 'Services' },
  { id: 'plan', label: 'Plan your project' },
  { id: 'faqs', label: 'FAQs' },
];

/**
 * One need-based solution as a page: a photo hero, a row of section links that stays in view, the problem as four cards,
 * the practical ideas as picture cards, how it looks room by room with real designs to save, the Grihvasu services that carry
 * it out, a five-step planner that turns the customer's choices into one request, and the questions people ask. Everything is
 * driven by `content/solutions`. There is no professional to browse or contact: Grihvasu reviews the request and assigns one.
 */
export default function SolutionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { isSaved, toggle } = useFavorites();
  const categories = useAsync(categoryService.list);
  const solution = solutionById(id);
  const selection = useSolutionSelection(id ?? '');
  const scroll = useRef<ScrollViewInstance>(null);
  const ys = useRef<Record<string, number>>({});
  const [active, setActive] = useState('overview');
  const [stuck, setStuck] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  if (!solution) {
    return (
      <View style={[styles.root, styles.pad, { paddingTop: insets.top + 24 }]}>
        <AppText variant="h2">Solution not found</AppText>
        <Button label="Back to Home" onPress={() => router.replace('/')} />
      </View>
    );
  }

  const place = (key: string, y: number) => {
    ys.current[key] = y;
  };
  const goTo = (key: string) => {
    const y = ys.current[key] ?? 0;
    scroll.current?.scrollTo({ y: key === 'overview' ? 0 : Math.max(0, y - NAV_H - insets.top + 4), animated: true });
    setActive(key);
  };
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    setStuck(y >= (ys.current.nav ?? Infinity) - 1);
    const probe = y + NAV_H + insets.top + 40;
    let current = 'overview';
    for (const s of SECTIONS) if ((ys.current[s.id] ?? Infinity) <= probe) current = s.id;
    setActive((prev) => (prev === current ? prev : current));
  };
  const showToast = (message: string) => {
    setToast(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), TOAST_MS);
  };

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
  const heroPhoto = solution.heroImage ?? solution.image;
  const closing = solution.closing ?? { title: 'Ready to make more of your home?', body: 'Tell Grihvasu what you want to improve, share your inspirations and let us help plan the next steps.' };

  return (
    <View style={styles.root}>
      <ScrollView
        ref={scroll}
        stickyHeaderIndices={[2]}
        onScroll={onScroll}
        scrollEventThrottle={32}
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        <Anchor id="overview" place={place} style={{ height: HERO_H, backgroundColor: solution.tint }}>
          {heroPhoto ? (
            <RemoteImage src={heroPhoto} width={width} height={HERO_H} style={StyleSheet.absoluteFill} />
          ) : (
            <View style={styles.bigIcon}>
              <Feather name={solution.icon} size={64} color={colors.forest} />
            </View>
          )}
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
        </Anchor>

        <View style={styles.hero}>
          <AppText variant="eyebrow" color={colors.clay}>
            {solution.category.toUpperCase()}
          </AppText>
          <AppText variant="display" accessibilityRole="header">
            {solution.heroTitle ?? solution.title}
          </AppText>
          <AppText variant="body" color={colors.inkSoft}>
            {solution.heroDescription ?? solution.description}
          </AppText>
          <View style={styles.ctas}>
            <Button label="Plan This Improvement" onPress={() => goTo('plan')} />
            <Button label="Explore Ideas" variant="quiet" onPress={() => goTo('solutions')} />
          </View>
          <View style={styles.trust}>
            <Feather name="shield" size={14} color={colors.forest} />
            <AppText variant="caption" color={colors.inkSoft} style={styles.flex}>
              No obligation. Grihvasu reviews your request and shares an itemised quotation you can accept or decline.
            </AppText>
          </View>
        </View>

        <Anchor id="nav" place={place}>
          <SolutionNav items={SECTIONS} active={active} onSelect={goTo} topInset={stuck ? insets.top : 0} />
        </Anchor>

        <Anchor id="why" place={place}>
          <SectionBlock eyebrow="Why this matters" title={solution.problem.title}>
            <ProblemBlock solution={solution} />
          </SectionBlock>
        </Anchor>

        <Anchor id="solutions" place={place}>
          <SectionBlock eyebrow="Practical solutions" title={solution.ideasTitle ?? 'Ideas that help'}>
            <IdeaGrid solution={solution} onViewIdeas={() => goTo('rooms')} />
          </SectionBlock>
        </Anchor>

        <Anchor id="rooms" place={place}>
          <SectionBlock eyebrow="By room" title="See how these ideas work in your home">
            <RoomExamples
              solution={solution}
              categories={categories.data ?? []}
              attached={selection.designs}
              onToggled={(d, added) => showToast(added ? `Added to your plan: ${d.title}` : `Removed from your plan: ${d.title}`)}
            />
          </SectionBlock>
        </Anchor>

        <Anchor id="services" place={place}>
          <SectionBlock eyebrow="Grihvasu services" title="How Grihvasu can help">
            <RelatedServices solution={solution} categories={categories.data ?? []} />
          </SectionBlock>
        </Anchor>

        <Anchor id="plan" place={place}>
          <SectionBlock eyebrow="Plan this improvement" title="Tell us what you want to change">
            <SolutionPlanner solution={solution} selection={selection} onApply={apply} />
          </SectionBlock>
        </Anchor>

        <Anchor id="faqs" place={place}>
          <SectionBlock title="Questions people ask">
            <FAQAccordion items={solution.faqs} />
          </SectionBlock>
        </Anchor>

        <View style={styles.closing}>
          <AppText variant="h2" color={colors.white}>
            {closing.title}
          </AppText>
          <AppText variant="body" color="rgba(255,255,255,0.88)">
            {closing.body}
          </AppText>
          <Button label="Plan This Improvement" variant="light" onPress={() => goTo('plan')} />
        </View>
      </ScrollView>

      {toast ? (
        <View style={[styles.toast, { bottom: insets.bottom + 20 }]} accessibilityLiveRegion="polite" pointerEvents="none">
          <Feather name="check-circle" size={16} color={colors.white} />
          <AppText variant="captionStrong" color={colors.white} style={styles.flex} numberOfLines={2}>
            {toast}
          </AppText>
        </View>
      ) : null}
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
  hero: { gap: 10, padding: screenGutter, paddingTop: 20 },
  ctas: { gap: 10, marginTop: 4 },
  trust: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  closing: { gap: 10, margin: screenGutter, padding: 20, borderRadius: radius.xl, backgroundColor: colors.forestDeep, ...shadow.card },
  toast: { position: 'absolute', left: screenGutter, right: screenGutter, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14, borderRadius: radius.lg, backgroundColor: colors.forestDeep, ...shadow.floating },
});
