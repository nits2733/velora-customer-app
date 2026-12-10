import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, Share, StyleSheet, View, useWindowDimensions, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LiveStyleIdeas } from '@/components/aesthetic/LiveStyleIdeas';
import { AestheticPicture } from '@/components/aesthetic/AestheticPicture';
import { MaterialBoard } from '@/components/aesthetic/MaterialBoard';
import { Personaliser } from '@/components/aesthetic/Personaliser';
import { PriceEstimator } from '@/components/aesthetic/PriceEstimator';
import { FitSection, IntensityCompare, Process, RoomApplications, SimilarAesthetics } from '@/components/aesthetic/AestheticSections';
import { FAQAccordion } from '@/components/services/FAQAccordion';
import { SectionBlock } from '@/components/serviceDetail/ServiceSections';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { HeartButton } from '@/components/ui/HeartButton';
import { Pressable } from '@/components/ui/Pressable';
import { aestheticById } from '@/content/aesthetics';
import { useCategories } from '@/hooks/useCategories';
import { useFavorites } from '@/hooks/useFavorites';
import { useSession } from '@/session/useSession';
import { aestheticStore, useAestheticDraft } from '@/state/aestheticStore';
import { briefStore } from '@/state/briefStore';
import { colors, radius, screenGutter } from '@/theme';
import { aestheticToBriefPatch, type ProjectScope } from '@/utils/aestheticBrief';
import { firstSentence } from '@/utils/solutionBrief';

/** A photo needs room to show the space; the palette strip does not. */
const PHOTO_BAND_H = 380;
const PALETTE_BAND_H = 180;

/**
 * One aesthetic as a page for someone who has never heard its name: what their home would look like, whether it suits them,
 * the rooms, what the materials are, what the package costs and covers, and one place to plan it for their home. It does not
 * show a match score or a popularity claim.
 */
export default function AestheticScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { isSaved, toggle } = useFavorites();
  const categories = useCategories();
  const aesthetic = aestheticById(id);
  const draft = useAestheticDraft(id ?? '');
  const { status } = useSession();
  const scroll = useRef<ScrollViewInstance>(null);
  const bandH = aesthetic?.image ? PHOTO_BAND_H : PALETTE_BAND_H;
  const [offsets, setOffsets] = useState<Record<string, number>>({});

  if (!aesthetic) {
    return (
      <View style={[styles.root, styles.pad, { paddingTop: insets.top + 24 }]}>
        <AppText variant="h2">Aesthetic not found</AppText>
        <Button label="Back to Home" onPress={() => router.replace('/')} />
      </View>
    );
  }

  const mark = (key: string) => ({ onLayout: (e: { nativeEvent: { layout: { y: number } } }) => setOffsets((o) => ({ ...o, [key]: e.nativeEvent.layout.y })) });
  const go = (key: string) => scroll.current?.scrollTo({ y: Math.max(0, (offsets[key] ?? 0) - 12), animated: true });

  const apply = (area?: number, scope: ProjectScope = draft.scope) => {
    briefStore.patch(
      'full-home',
      aestheticToBriefPatch(aesthetic, briefStore.get('full-home'), { rooms: draft.rooms, intensity: draft.intensity, materials: draft.materials, area, scope, roomStyles: draft.roomStyles }),
    );
    router.push({ pathname: '/request/new', params: { service: 'full-home' } });
  };

  const share = async () => {
    try {
      await Share.share({ message: `${aesthetic.title}: ${aesthetic.tagline} ${aesthetic.intro}` });
    } catch {
      // Sharing is a convenience; nothing to recover if it is cancelled or unavailable.
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: insets.bottom + 32 }} showsVerticalScrollIndicator={false}>
        <View style={{ height: bandH }}>
          <AestheticPicture aesthetic={aesthetic} width={width} height={bandH} />
          <Pressable
            style={[styles.round, styles.back, { top: insets.top + 8 }]}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Feather name="arrow-left" size={20} color={colors.ink} />
          </Pressable>
          <View style={[styles.actions, { top: insets.top + 8 }]}>
            <Pressable style={styles.round} onPress={share} accessibilityRole="button" accessibilityLabel={`Share ${aesthetic.title}`}>
              <Feather name="share-2" size={18} color={colors.ink} />
            </Pressable>
            <HeartButton saved={isSaved(`aesthetic-${aesthetic.id}`)} onToggle={() => toggle(`aesthetic-${aesthetic.id}`)} />
          </View>
        </View>

        <View style={styles.hero}>
          <AppText variant="eyebrow" color={colors.clay}>
            Explore this design style · {aesthetic.number}
          </AppText>
          <AppText variant="display" accessibilityRole="header">
            {aesthetic.title}
          </AppText>
          <AppText variant="h3">{aesthetic.tagline}</AppText>
          <AppText variant="body" color={colors.inkSoft}>
            {aesthetic.intro}
          </AppText>
          <View style={styles.keywords}>
            {aesthetic.keywords.map((k) => (
              <Chip key={k} label={k} selected={false} onPress={() => go('materials')} />
            ))}
          </View>
          <AppText variant="captionStrong">You might love this style if you prefer:</AppText>
          {aesthetic.lovesIf.slice(0, 3).map((line) => (
            <View key={line} style={styles.loves}>
              <Feather name="check" size={14} color={colors.forest} style={styles.tick} />
              <AppText variant="caption" color={colors.inkSoft} style={styles.flex}>
                {line}
              </AppText>
            </View>
          ))}
          <View style={styles.heroActions}>
            <View style={styles.flex}>
              <Button label={`Bring ${aesthetic.short} into my home`} onPress={() => go('personalise')} />
            </View>
            <View style={styles.flex}>
              <Button label="Explore this aesthetic" variant="quiet" onPress={() => go('fit')} />
            </View>
          </View>
        </View>

        <View {...mark('fit')}>
          <SectionBlock eyebrow="Is this your kind of home?" title={`What ${aesthetic.short} looks like at home`}>
            <AppText variant="body" color={colors.inkSoft} style={styles.intro}>
              {firstSentence(aesthetic.philosophy.body)}
            </AppText>
            <FitSection aesthetic={aesthetic} />
          </SectionBlock>
        </View>

        <SectionBlock eyebrow="Rooms" title={`See ${aesthetic.short} in different rooms`}>
          <RoomApplications aesthetic={aesthetic} categories={categories.data ?? []} />
        </SectionBlock>

        <LiveStyleIdeas short={aesthetic.short} />

        <View {...mark('materials')}>
          <SectionBlock eyebrow="Colours and materials" title="What it is made of, in plain words">
            <MaterialBoard aesthetic={aesthetic} saved={draft.materials} onToggle={(m) => aestheticStore.toggleMaterial(aesthetic.id, m)} signedIn={status === 'signedIn'} />
          </SectionBlock>
        </View>

        <SectionBlock eyebrow="Cost" title="What will it cost?">
          <PriceEstimator
            aesthetic={aesthetic}
            scope={draft.scope}
            onScope={(s) => aestheticStore.setScope(aesthetic.id, s)}
            onEstimate={(area) => apply(area, 'whole-home')}
            onPlan={() => go('personalise')}
          />
        </SectionBlock>

        {aesthetic.intensities.every((i) => i.tagline) ? (
          <SectionBlock eyebrow="Levels" title="One style. Three ways to make it yours.">
            <IntensityCompare aesthetic={aesthetic} />
          </SectionBlock>
        ) : null}

        <View {...mark('personalise')}>
          <SectionBlock eyebrow="Make it your own" title={`Create your version of ${aesthetic.short}`}>
            <Personaliser aesthetic={aesthetic} draft={draft} onApply={() => apply()} />
          </SectionBlock>
        </View>

        <SectionBlock eyebrow="How it works" title={`How Grihvasu brings ${aesthetic.short} to life`}>
          <Process aesthetic={aesthetic} />
        </SectionBlock>

        <SectionBlock title="Questions people ask">
          <FAQAccordion items={aesthetic.faqs} />
        </SectionBlock>

        <SectionBlock eyebrow="Discovery" title="Similar styles">
          <SimilarAesthetics aesthetic={aesthetic} />
        </SectionBlock>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  pad: { paddingHorizontal: screenGutter, gap: 8, marginTop: 8 },
  intro: { paddingHorizontal: screenGutter, marginBottom: 10 },
  round: { width: 44, height: 44, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  back: { position: 'absolute', left: screenGutter },
  actions: { position: 'absolute', right: screenGutter, flexDirection: 'row', gap: 8, alignItems: 'center' },
  hero: { gap: 8, padding: screenGutter, paddingTop: 20 },
  keywords: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  loves: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  tick: { marginTop: 2 },
  heroActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
});
