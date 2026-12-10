import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/ui/AppText';
import { PinCaption, PinsOverlay } from '@/components/design/DesignPins';
import { AdaptBlock, MaterialsList, RelatedDesigns, RelevantServices, WhyItWorks } from '@/components/design/LiveDesignSections';
import { allRoomDesigns } from '@/content/rooms';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { HeartButton } from '@/components/ui/HeartButton';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { useCategories } from '@/hooks/useCategories';
import { isGone, useExploreDesign } from '@/hooks/useExploreApi';
import { useFavorites } from '@/hooks/useFavorites';
import { apiDesigns } from '@/state/apiDesigns';
import { briefStore, useBrief } from '@/state/briefStore';
import { colors, radius, screenGutter } from '@/theme';
import { heroHeightFor } from '@/utils/pins';
import { ADAPT_MODES, requestTargetFor, splitMaterials, withDesignNote, withoutDesignNote, type AdaptMode } from '@/utils/designRequest';
import { apiKey } from '@/utils/exploreFeed';
import { formatBudgetRange, formatRupees } from '@/utils/format';
import { ApiError } from '@/services/apiClient';

const HERO_H = 400;

const IDLE = 'idle';

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Notes the app already holds for the same design (matched by title), as the points under "Why it works". A renamed or new design has none, and the section is simply absent. */
function twinPoints(title: string): string[] {
  return allRoomDesigns().find((d) => same(d.title, title))?.special.slice(0, 4) ?? [];
}

/** One design from the admin's live library: its photos, what it is, and the project facts the admin filled in. Only what exists is shown. */
export default function DesignDetailScreen() {
  const { id: idParam } = useLocalSearchParams<{ id: string }>();
  const id = Number(idParam);
  const valid = Number.isInteger(id) && id > 0;
  const insets = useSafeAreaInsets();
  const { width, height: windowHeight } = useWindowDimensions();
  const { isSaved, toggle } = useFavorites();
  const design = useExploreDesign(valid ? id : null);
  const categories = useCategories();
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<AdaptMode>(ADAPT_MODES[0].id);
  const [picked, setPicked] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [openPin, setOpenPin] = useState<number | null>(null);
  const key = apiKey(id);

  const data = design.data;
  const target = data ? requestTargetFor(data.categoryId, categories.data ?? []) : null;
  const brief = useBrief(target?.briefKey ?? IDLE);
  const attached = !!target && brief.designs.includes(key);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/explore'));

  if (!valid || (design.isError && isGone(design.error))) {
    return (
      <View style={[styles.empty, { paddingTop: insets.top + 24 }]}>
        <AppText variant="h2" accessibilityRole="header">
          This design is no longer available
        </AppText>
        <AppText variant="body" color={colors.inkSoft}>
          It may have been taken down. You can keep browsing other designs.
        </AppText>
        <Button label="Back to Explore" onPress={() => router.replace('/explore')} style={styles.gap} />
      </View>
    );
  }

  if (design.isError) {
    const error = design.error instanceof ApiError ? design.error : new ApiError('Something went wrong', -1);
    return (
      <View style={[styles.empty, { paddingTop: insets.top + 24 }]}>
        <ErrorState error={error} onRetry={() => design.refetch()} />
        <Button label="Go back" variant="quiet" onPress={back} />
      </View>
    );
  }

  if (!data || !target) {
    return (
      <View style={styles.root}>
        <Skeleton height={HERO_H} r={0} />
        <View style={styles.body}>
          <Skeleton height={28} width="70%" />
          <Skeleton height={80} />
        </View>
      </View>
    );
  }

  const images = data.images;
  const pins = data.hotspots;
  // With pins the photo is shown whole (its own shape), so each pin lands on the object the admin chose.
  const heroH = pins.length ? heroHeightFor(width, data.coverAspectRatio, { min: 320, max: Math.round(windowHeight * 0.72), fallback: HERO_H }) : HERO_H;
  const materials = splitMaterials(data.materials);
  const points = twinPoints(data.title);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  const budget = formatBudgetRange(data.budgetMin, data.budgetMax);
  const facts: { label: string; value: string }[] = [
    data.areaSqft ? { label: 'Area', value: `${data.areaSqft} sq ft` } : null,
    data.roomSize ? { label: 'Room size', value: data.roomSize } : null,
    data.projectDuration ? { label: 'Project duration', value: data.projectDuration } : null,
    data.materials ? { label: 'Materials', value: data.materials } : null,
  ].filter((f): f is { label: string; value: string } => f !== null);
  const estimates: { label: string; value: string }[] = [
    data.priceEstimate ? { label: 'Estimated cost', value: formatRupees(data.priceEstimate) } : null,
    budget ? { label: 'Estimated budget', value: budget } : null,
  ].filter((f): f is { label: string; value: string } => f !== null);

  const attach = () => {
    apiDesigns.remember({ id: data.id, title: data.title, image: data.coverImageUrl, categoryName: data.categoryName });
    if (!attached) briefStore.toggleDesign(target.briefKey, key);
    briefStore.patch(target.briefKey, { extra: withDesignNote(briefStore.get(target.briefKey).extra, data.title, mode, mode === 'selected' ? picked : [], notes) });
    router.push({ pathname: '/request/new', params: target.params });
  };
  const detach = () => {
    briefStore.toggleDesign(target.briefKey, key);
    briefStore.patch(target.briefKey, { extra: withoutDesignNote(briefStore.get(target.briefKey).extra, data.title) });
  };
  const togglePicked = (e: string) => setPicked((p) => (p.includes(e) ? p.filter((x) => x !== e) : [...p, e]));

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 110 }} showsVerticalScrollIndicator={false}>
        <View style={[styles.hero, { height: heroH }]}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onScroll}
            scrollEventThrottle={32}
            accessibilityLabel={`${data.title} photos, ${images.length} in total`}
          >
            {images.length ? (
              images.map((src, i) => (
                <View key={`${src}-${i}`} style={{ width, height: heroH }}>
                  <RemoteImage src={src} width={width} height={heroH} style={{ width, height: heroH }} accessibilityLabel={`${data.title}, photo ${i + 1} of ${images.length}`} />
                  {i === 0 && pins.length ? <PinsOverlay pins={pins} box={{ width, height: heroH }} aspect={data.coverAspectRatio} openIndex={openPin} onOpen={setOpenPin} /> : null}
                </View>
              ))
            ) : (
              <View style={{ width, height: heroH, backgroundColor: colors.surfaceMuted }} />
            )}
          </ScrollView>
          <LinearGradient colors={['rgba(8,24,16,0.4)', 'transparent']} style={styles.topFade} pointerEvents="none" />
          <View style={[styles.bar, { top: insets.top + 8 }]} pointerEvents="box-none">
            <Pressable style={styles.round} onPress={back} accessibilityRole="button" accessibilityLabel="Back">
              <Feather name="arrow-left" size={20} color={colors.ink} />
            </Pressable>
            <HeartButton saved={isSaved(key)} onToggle={() => toggle(key)} />
          </View>
          {openPin !== null && index === 0 && pins[openPin] ? <PinCaption pin={pins[openPin]} number={openPin + 1} bottom={14} onClose={() => setOpenPin(null)} /> : null}
          {images.length > 1 && openPin === null ? (
            <View style={styles.counter} pointerEvents="none" accessibilityLabel={`Photo ${index + 1} of ${images.length}`}>
              <AppText variant="captionStrong" color={colors.white}>
                {index + 1} / {images.length}
              </AppText>
            </View>
          ) : null}
        </View>

        <View style={styles.body}>
          {data.styleTags.length || data.badge ? (
            <View style={styles.tags}>
              {data.badge ? (
                <View style={[styles.tag, styles.badge]}>
                  <AppText variant="captionStrong" color={colors.white}>
                    {data.badge}
                  </AppText>
                </View>
              ) : null}
              {data.styleTags.map((t) => (
                <View key={t} style={styles.tag}>
                  <AppText variant="captionStrong" color={colors.forestDeep}>
                    {t}
                  </AppText>
                </View>
              ))}
            </View>
          ) : null}
          <AppText variant="h1" accessibilityRole="header">
            {data.title}
          </AppText>
          {data.categoryName ? (
            <AppText variant="bodyStrong" color={colors.forest}>
              {data.categoryName}
            </AppText>
          ) : null}
          {data.description ?? data.summary ? (
            <AppText variant="body" color={colors.inkSoft}>
              {data.description ?? data.summary}
            </AppText>
          ) : null}

          {facts.length || estimates.length ? (
            <View style={styles.card}>
              <AppText variant="h3" accessibilityRole="header">
                Project details
              </AppText>
              {facts.map((f) => (
                <Row key={f.label} label={f.label} value={f.value} />
              ))}
              {estimates.map((f) => (
                <Row key={f.label} label={f.label} value={f.value} />
              ))}
              {estimates.length ? (
                <AppText variant="caption" color={colors.inkSoft}>
                  Estimates are indicative. Actual cost and work may differ for your home.
                </AppText>
              ) : null}
            </View>
          ) : null}

          {attached ? <Button label="Remove from my request" variant="quiet" onPress={detach} /> : null}
        </View>

        <WhyItWorks points={points} />
        <MaterialsList items={materials} details={data.materialDetails} />
        <AdaptBlock mode={mode} onMode={setMode} elements={materials} picked={picked} onToggle={togglePicked} notes={notes} onNotes={setNotes} />
        <RelatedDesigns categoryId={data.categoryId} excludeId={data.id} />
        <RelevantServices room={data.categoryName} text={[data.title, data.description ?? '', ...data.styleTags].join(' ')} />
      </ScrollView>
      <View style={[styles.bar2, { paddingBottom: insets.bottom + 10 }]}>
        <Button label={attached ? 'Continue your request' : 'Request This Design'} onPress={attach} />
      </View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="captionStrong" color={colors.inkSoft} style={styles.rowLabel}>
        {label}
      </AppText>
      <AppText variant="body" style={styles.rowValue}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  hero: { backgroundColor: colors.surfaceMuted },
  topFade: { ...StyleSheet.absoluteFill, height: 140 },
  bar: { position: 'absolute', left: screenGutter, right: screenGutter, flexDirection: 'row', justifyContent: 'space-between' },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  counter: { position: 'absolute', right: screenGutter, bottom: 14, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: 'rgba(8,24,16,0.65)' },
  body: { padding: screenGutter, paddingTop: 20, gap: 12 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.sm, backgroundColor: colors.forestSoft },
  badge: { backgroundColor: colors.forest },
  card: { padding: 16, gap: 10, borderRadius: radius.lg, backgroundColor: colors.surface },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  rowLabel: { width: 118 },
  rowValue: { flex: 1 },
  bar2: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 10, paddingHorizontal: screenGutter, backgroundColor: colors.bg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  empty: { flex: 1, padding: screenGutter, gap: 10, backgroundColor: colors.bg },
  gap: { marginTop: 12 },
});
