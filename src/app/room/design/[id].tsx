import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AnnotatedImage,
  BriefBar,
  DesignStory,
  EditorialHeading,
  EditorialHero,
  ElementTiles,
  ExploreTile,
  MaterialBoard,
  StickyUseBar,
  UseDesignBlock,
} from '@/components/room/editorial/EditorialSections';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { editorialFor } from '@/content/rooms/editorial';
import { roomDesignById } from '@/content/rooms';
import { routeIdFor } from '@/content/serviceDetails';
import { useAsync } from '@/hooks/useAsync';
import { useFavorites } from '@/hooks/useFavorites';
import { categoryService } from '@/services/categoryService';
import { briefStore, useBrief } from '@/state/briefStore';
import { colors, screenGutter } from '@/theme';
import { elementInBrief, elementOutOfBriefPatch, elementToBriefPatch, planToBriefPatch, similarDesigns } from '@/utils/roomBrief';

/**
 * One design in detail, told as a story: the photo, why it works, the parts you can tap and explore, what it is made of, and what
 * you can bring into your own home. It is a reference, so the page says so. "Use this design" attaches it to the full-home brief.
 */
export default function RoomDesignScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { width, height: windowHeight } = useWindowDimensions();
  const { isSaved, toggle } = useFavorites();
  const categories = useAsync(categoryService.list);
  const brief = useBrief('full-home');
  const [pastHero, setPastHero] = useState(false);
  const found = id ? roomDesignById(id) : null;
  const heroH = Math.round(windowHeight * 0.62);

  if (!found) {
    return (
      <View style={[styles.root, styles.pad, { paddingTop: insets.top + 24 }]}>
        <AppText variant="h2">Design not found</AppText>
        <Button label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>
    );
  }

  const { design, config } = found;
  const editorial = editorialFor(design.id);
  const hotspots = editorial?.hotspots ?? [];
  const story = editorial?.story ?? design.special.map((s, i) => ({ title: `Moment ${i + 1}`, body: s }));
  const used = brief.designs.includes(design.id);
  const saved = isSaved(design.id);
  const room = (categories.data ?? []).find((c) => c.serviceGroup === 'HOME_PROJECT' && c.name === config.name);
  const typeLabel = config.types.find((t) => t.id === design.type)?.label ?? '';
  const similar = similarDesigns(config, design);
  const elements = config.elements.filter((e) => design.elements.includes(e.id));
  const parts = config.elements.filter((e) => elementInBrief(config, brief, e.id)).length;
  const stickyH = insets.bottom + 68;
  const tileW = Math.round(width * 0.62);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const useDesign = () => {
    if (used) return briefStore.toggleDesign('full-home', design.id);
    // Adds the room and the design to the full-home draft without changing anything else the customer entered.
    briefStore.patch('full-home', planToBriefPatch(config, brief, { type: design.type, improve: [], size: null }, [design.id]));
  };
  const toggleElement = (elementId: string) =>
    briefStore.patch('full-home', elementInBrief(config, brief, elementId) ? elementOutOfBriefPatch(config, brief, elementId) : elementToBriefPatch(config, brief, elementId));
  const plan = () => router.push({ pathname: '/request/new', params: room ? { service: 'full-home', room: String(room.id) } : { service: 'full-home' } });
  const openService = (key: string) => {
    const route = routeIdFor(key, categories.data ?? []);
    if (route) router.push({ pathname: '/service/[id]', params: { id: route } });
  };
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const past = e.nativeEvent.contentOffset.y > heroH - 80;
    if (past !== pastHero) setPastHero(past);
  };
  const notice = `This design is a reference. It can be adapted to your room’s size and your budget, and Grihvasu’s professional will confirm what is possible.${config.scopeNote ? ` ${config.scopeNote}` : ''}`;

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 170 }} showsVerticalScrollIndicator={false} onScroll={onScroll} scrollEventThrottle={64}>
        <EditorialHero
          design={design}
          collection={`${config.name} collection`}
          width={width}
          height={heroH}
          top={insets.top + 8}
          saved={saved}
          onToggleSaved={() => toggle(design.id)}
          onBack={back}
        />

        <View style={styles.intro}>
          <AppText variant="eyebrow" color={colors.clay}>
            {typeLabel}
          </AppText>
          <AppText variant="h3" style={styles.lead}>
            {design.about}
          </AppText>
        </View>

        <DesignStory moments={story} />

        {hotspots.length ? (
          <AnnotatedImage
            design={design}
            config={config}
            hotspots={hotspots}
            width={width - screenGutter * 2}
            aspect={editorial?.aspect}
            isAdded={(elementId) => elementInBrief(config, brief, elementId)}
            onToggleElement={toggleElement}
          />
        ) : null}

        <MaterialBoard design={design} />

        <ElementTiles
          design={design}
          config={config}
          elements={elements}
          hotspots={hotspots}
          elementPhotos={editorial?.elementPhotos}
          isAdded={(elementId) => elementInBrief(config, brief, elementId)}
          onToggleElement={toggleElement}
          onOpenService={openService}
        />

        <UseDesignBlock noun={config.noun} used={used} saved={saved} notice={notice} onUse={useDesign} onToggleSaved={() => toggle(design.id)} onPlan={plan} />

        {similar.length ? (
          <View>
            <EditorialHeading eyebrow="Keep exploring" title="More designs like this" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.similar}>
              {similar.map((s) => (
                <ExploreTile
                  key={s.id}
                  design={s}
                  typeLabel={config.types.find((t) => t.id === s.type)?.label ?? ''}
                  width={tileW}
                  onPress={() => router.push({ pathname: '/room/design/[id]', params: { id: s.id } })}
                />
              ))}
            </ScrollView>
          </View>
        ) : null}
      </ScrollView>
      <BriefBar designs={brief.designs.length} parts={parts} bottom={pastHero ? stickyH + 8 : insets.bottom + 12} onOpen={plan} />
      <StickyUseBar visible={pastHero} noun={config.noun} used={used} bottom={insets.bottom} onUse={useDesign} onPlan={plan} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  pad: { padding: screenGutter, gap: 10 },
  intro: { paddingHorizontal: screenGutter, paddingTop: 28, gap: 8 },
  lead: { lineHeight: 28, fontSize: 20 },
  similar: { gap: 14, paddingHorizontal: screenGutter },
});
