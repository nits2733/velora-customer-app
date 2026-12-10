import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SectionBlock } from '@/components/serviceDetail/ServiceSections';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { routeIdFor, serviceCatalog } from '@/content/serviceDetails';
import type { RoomConfig } from '@/content/rooms/types';
import { useFavorites } from '@/hooks/useFavorites';
import type { Category } from '@/types/api';
import { colors, radius, screenGutter, shadow } from '@/theme';
import type { DesignFilters } from '@/utils/roomBrief';
import { LiveRoomIdeas } from './LiveRoomIdeas';
import { RoomDesignGallery } from './RoomDesignGallery';
import { RoomPlanner } from './RoomPlanner';

const HERO_H = 400;

interface Props {
  config: RoomConfig;
  categories: Category[];
  room: Category;
  initialFilters?: DesignFilters;
}

/** The full room page: hero, room types, filterable designs, parts of the room, a guided plan, and the services that do the work. */
export function RichRoomPage({ config, categories, room, initialFilters = {} }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { isSaved } = useFavorites();
  const scroll = useRef<ScrollViewInstance>(null);
  const [offsets, setOffsets] = useState<Record<string, number>>({});
  const [filters, setFilters] = useState<DesignFilters>(initialFilters);

  const mark = (key: string) => ({ onLayout: (e: { nativeEvent: { layout: { y: number } } }) => setOffsets((o) => ({ ...o, [key]: e.nativeEvent.layout.y })) });
  const go = (key: string) => scroll.current?.scrollTo({ y: Math.max(0, (offsets[key] ?? 0) - 12), animated: true });
  const filter = (next: DesignFilters) => {
    setFilters(next);
    setTimeout(() => go('gallery'), 50);
  };

  const savedForRoom = config.designs.filter((d) => isSaved(d.id)).map((d) => d.id);
  const serviceRoute = (key: string) => routeIdFor(key, categories);
  const openService = (key: string) => {
    const id = serviceRoute(key);
    if (id) router.push({ pathname: '/service/[id]', params: { id } });
  };

  return (
    <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: insets.bottom + 32 }} showsVerticalScrollIndicator={false}>
      <View style={{ height: HERO_H }}>
        <RemoteImage src={room.imageUrl ?? config.hero.image} width={width} height={HERO_H} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={['rgba(8,24,16,0.45)', 'transparent']} style={styles.top} pointerEvents="none" />
        <LinearGradient colors={['transparent', 'rgba(8,24,16,0.85)']} style={styles.bottom} pointerEvents="none" />
        <Pressable
          style={[styles.back, { top: insets.top + 8 }]}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Feather name="arrow-left" size={20} color={colors.ink} />
        </Pressable>
        <View style={styles.heroCopy}>
          <AppText variant="eyebrow" color={colors.peach}>
            Explore by room
          </AppText>
          <AppText variant="display" color={colors.white} accessibilityRole="header">
            {config.name}
          </AppText>
          <AppText variant="h3" color={colors.white}>
            {config.hero.headline}
          </AppText>
          <AppText variant="body" color="rgba(255,255,255,0.9)">
            {config.hero.body}
          </AppText>
          <View style={styles.heroActions}>
            <View style={styles.heroBtn}>
              <Button label={config.hero.primary} onPress={() => go('plan')} />
            </View>
            <View style={styles.heroBtn}>
              <Button label={config.hero.secondary} variant="light" onPress={() => go('gallery')} />
            </View>
          </View>
        </View>
      </View>

      <View style={styles.quick} accessibilityRole="menu">
        <AppText variant="captionStrong" color={colors.inkSoft}>
          Start with
        </AppText>
        {config.types.slice(0, 3).map((t) => (
          <Pressable key={t.id} style={styles.quickChip} onPress={() => filter({ ...filters, type: t.id })} accessibilityRole="button" accessibilityLabel={`Show ${t.label} designs`}>
            <AppText variant="captionStrong" color={colors.forestDeep}>
              {t.label}
            </AppText>
          </Pressable>
        ))}
      </View>

      <SectionBlock eyebrow="Room discovery" title={config.typesTitle}>
        <View style={styles.types}>
          {config.types.map((t) => (
            <Pressable
              key={t.id}
              style={[styles.type, filters.type === t.id && styles.typeOn]}
              onPress={() => filter({ ...filters, type: filters.type === t.id ? undefined : t.id })}
              accessibilityRole="button"
              accessibilityState={{ selected: filters.type === t.id }}
              accessibilityLabel={`${t.label}. ${t.blurb}`}
            >
              <View style={styles.typeIcon}>
                <Feather name={t.icon} size={18} color={colors.forest} />
              </View>
              <AppText variant="bodyStrong">{t.label}</AppText>
              <AppText variant="caption" color={colors.inkSoft}>
                {t.blurb}
              </AppText>
            </Pressable>
          ))}
        </View>
      </SectionBlock>

      <LiveRoomIdeas categoryId={room.id} roomName={room.name} titled={`Latest ${config.noun} designs`} />

      <View {...mark('gallery')}>
        <SectionBlock eyebrow="Inspiration" title={`Ideas for your ${config.noun}`}>
          <AppText variant="caption" color={colors.inkSoft} style={styles.note}>
            These are design references. Any of them can be adapted to your room’s size and your budget.
          </AppText>
          <RoomDesignGallery config={config} filters={filters} onChange={setFilters} />
        </SectionBlock>
      </View>

      <SectionBlock eyebrow="Change one thing" title={`Explore ${config.noun} elements`}>
        <AppText variant="caption" color={colors.inkSoft} style={styles.note}>
          Not redoing the whole room? Pick the part you want to change.{config.scopeNote ? ` ${config.scopeNote}` : ''}
        </AppText>
        <View style={styles.types}>
          {config.elements.map((e) => {
            const svc = e.service ? serviceCatalog[e.service] : undefined;
            return (
              <View key={e.id} style={[styles.type, filters.element === e.id && styles.typeOn]}>
                <Pressable
                  onPress={() => filter({ ...filters, element: filters.element === e.id ? undefined : e.id })}
                  accessibilityRole="button"
                  accessibilityState={{ selected: filters.element === e.id }}
                  accessibilityLabel={`${e.label}. ${e.blurb}. Show matching designs`}
                  style={styles.elementTop}
                >
                  <View style={styles.typeIcon}>
                    <Feather name={e.icon} size={18} color={colors.forest} />
                  </View>
                  <AppText variant="bodyStrong">{e.label}</AppText>
                  <AppText variant="caption" color={colors.inkSoft}>
                    {e.blurb}
                  </AppText>
                </Pressable>
                {e.note ? (
                  <AppText variant="caption" color={colors.inkMuted}>
                    {e.note}
                  </AppText>
                ) : null}
                {svc && e.service && serviceRoute(e.service) ? (
                  <Pressable onPress={() => openService(e.service as string)} accessibilityRole="link" accessibilityLabel={`Open ${svc.name} service`} style={styles.serviceLink}>
                    <AppText variant="captionStrong" color={colors.forest}>
                      {svc.name} service →
                    </AppText>
                  </Pressable>
                ) : null}
              </View>
            );
          })}
        </View>
      </SectionBlock>

      <View {...mark('plan')}>
        <SectionBlock eyebrow="Plan with Grihvasu" title={config.planner.title}>
          <RoomPlanner config={config} categoryId={room.id} designIds={savedForRoom} />
        </SectionBlock>
      </View>

      <SectionBlock eyebrow="Services" title={`Services for your ${config.noun}`}>
        <View style={styles.services}>
          {config.services.map((s) => {
            const svc = serviceCatalog[s.key];
            if (!svc || !serviceRoute(s.key)) return null;
            return (
              <Pressable key={s.key} style={styles.service} onPress={() => openService(s.key)} accessibilityRole="link" accessibilityLabel={`${svc.name}. ${s.blurb}`}>
                <View style={styles.typeIcon}>
                  <Feather name={svc.icon} size={18} color={colors.forest} />
                </View>
                <View style={styles.serviceCopy}>
                  <AppText variant="h3">{svc.name}</AppText>
                  <AppText variant="caption" color={colors.inkSoft}>
                    {s.blurb}
                  </AppText>
                </View>
                <Feather name="chevron-right" size={20} color={colors.inkMuted} />
              </Pressable>
            );
          })}
        </View>
      </SectionBlock>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 0, right: 0, top: 0, height: 120 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 320 },
  back: { position: 'absolute', left: screenGutter, width: 44, height: 44, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  heroCopy: { position: 'absolute', left: screenGutter, right: screenGutter, bottom: 20, gap: 6 },
  heroActions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  heroBtn: { flex: 1 },
  quick: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingHorizontal: screenGutter, paddingTop: 16 },
  quickChip: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: colors.forestSoft },
  note: { paddingHorizontal: screenGutter },
  types: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: screenGutter },
  type: { flexGrow: 1, flexBasis: '47%', minWidth: 150, gap: 4, padding: 14, borderRadius: radius.lg, borderWidth: 2, borderColor: 'transparent', backgroundColor: colors.surface, ...shadow.card },
  typeOn: { borderColor: colors.forest },
  typeIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.forestSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  elementTop: { gap: 4 },
  serviceLink: { minHeight: 44, justifyContent: 'center', marginTop: 4 },
  services: { gap: 10, paddingHorizontal: screenGutter },
  service: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.card },
  serviceCopy: { flex: 1, gap: 2 },
});
