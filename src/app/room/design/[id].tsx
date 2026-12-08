import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DesignCard, DesignPicture } from '@/components/room/DesignCard';
import { SectionBlock } from '@/components/serviceDetail/ServiceSections';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { HeartButton } from '@/components/ui/HeartButton';
import { Pressable } from '@/components/ui/Pressable';
import { roomDesignById } from '@/content/rooms';
import { routeIdFor, serviceCatalog } from '@/content/serviceDetails';
import { useAsync } from '@/hooks/useAsync';
import { useFavorites } from '@/hooks/useFavorites';
import { categoryService } from '@/services/categoryService';
import { briefStore, useBrief } from '@/state/briefStore';
import { colors, radius, screenGutter } from '@/theme';
import { elementInBrief, elementToBriefPatch, planToBriefPatch, similarDesigns } from '@/utils/roomBrief';

const HERO_H = 300;

/**
 * One design in detail: what it is, what it is made of, what makes it work, and the parts of it that Velora can build.
 * It is a reference, so the page says so. "Use this design" attaches it to the full-home brief for this room.
 */
export default function RoomDesignScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { isSaved, toggle } = useFavorites();
  const categories = useAsync(categoryService.list);
  const brief = useBrief('full-home');
  const found = id ? roomDesignById(id) : null;

  if (!found) {
    return (
      <View style={[styles.root, styles.pad, { paddingTop: insets.top + 24 }]}>
        <AppText variant="h2">Design not found</AppText>
        <Button label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>
    );
  }

  const { design, config } = found;
  const used = brief.designs.includes(design.id);
  const room = (categories.data ?? []).find((c) => c.serviceGroup === 'HOME_PROJECT' && c.name === config.name);
  const typeLabel = config.types.find((t) => t.id === design.type)?.label ?? '';
  const similar = similarDesigns(config, design);
  const elements = config.elements.filter((e) => design.elements.includes(e.id));

  const useDesign = () => {
    if (used) return briefStore.toggleDesign('full-home', design.id);
    // Adds the room and the design to the full-home draft without changing anything else the customer entered.
    briefStore.patch('full-home', planToBriefPatch(config, brief, { type: design.type, improve: [], size: null }, [design.id]));
  };
  const plan = () => router.push({ pathname: '/request/new', params: room ? { service: 'full-home', room: String(room.id) } : { service: 'full-home' } });
  const openService = (key: string) => {
    const route = routeIdFor(key, categories.data ?? []);
    if (route) router.push({ pathname: '/service/[id]', params: { id: route } });
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32 }} showsVerticalScrollIndicator={false}>
        <View>
          <DesignPicture design={design} width={width} height={HERO_H} />
          <Pressable
            style={[styles.back, { top: insets.top + 8 }]}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Feather name="arrow-left" size={20} color={colors.ink} />
          </Pressable>
          <HeartButton saved={isSaved(design.id)} onToggle={() => toggle(design.id)} style={[styles.heart, { top: insets.top + 8 }]} />
        </View>

        <View style={styles.pad}>
          <AppText variant="eyebrow" color={colors.clay}>
            {typeLabel} · {design.style}
          </AppText>
          <AppText variant="h1" accessibilityRole="header">
            {design.title}
          </AppText>
          <AppText variant="body" color={colors.inkSoft}>
            {design.about}
          </AppText>
          <View style={styles.notice}>
            <Feather name="info" size={16} color={colors.forest} />
            <AppText variant="caption" color={colors.inkSoft} style={styles.flex}>
              This design is a reference. It can be adapted to your room’s size and your budget, and Velora’s professional will confirm what is possible.{config.scopeNote ? ` ${config.scopeNote}` : ''}
            </AppText>
          </View>
        </View>

        <SectionBlock title="Design details">
          <View style={styles.list}>
            {design.details.map((row) => (
              <View key={row.label} style={styles.row}>
                <AppText variant="captionStrong" style={styles.label}>
                  {row.label}
                </AppText>
                <AppText variant="caption" color={colors.inkSoft} style={styles.flex}>
                  {row.value}
                </AppText>
              </View>
            ))}
          </View>
        </SectionBlock>

        <SectionBlock title="What makes this design special">
          <View style={styles.pad0}>
            {design.special.map((s) => (
              <View key={s} style={styles.bullet}>
                <Feather name="check" size={16} color={colors.forest} style={styles.tick} />
                <AppText variant="body" color={colors.inkSoft} style={styles.flex}>
                  {s}
                </AppText>
              </View>
            ))}
          </View>
        </SectionBlock>

        {elements.length ? (
          <SectionBlock title="Related elements">
            <View style={styles.pad0}>
              {elements.map((e) => {
                const svc = e.service ? serviceCatalog[e.service] : undefined;
                const service = e.service;
                const added = elementInBrief(config, brief, e.id);
                return (
                  <View key={e.id} style={styles.element}>
                    <Pressable style={styles.elementMain} onPress={() => (service ? openService(service) : undefined)} accessibilityRole={service ? 'link' : 'text'} accessibilityLabel={svc ? `${e.label}. Open ${svc.name} service` : e.label}>
                      <View style={styles.icon}>
                        <Feather name={e.icon} size={16} color={colors.forest} />
                      </View>
                      <View style={styles.flex}>
                        <AppText variant="bodyStrong">{e.label}</AppText>
                        <AppText variant="caption" color={colors.inkSoft}>
                          {svc ? `${svc.name} service →` : e.blurb}
                        </AppText>
                        {e.note ? (
                          <AppText variant="caption" color={colors.inkMuted}>
                            {e.note}
                          </AppText>
                        ) : null}
                      </View>
                    </Pressable>
                    {e.work ? (
                      <Chip
                        label={added ? 'Added' : 'Add to my brief'}
                        selected={added}
                        onPress={() => (added ? undefined : briefStore.patch('full-home', elementToBriefPatch(config, brief, e.id)))}
                      />
                    ) : null}
                  </View>
                );
              })}
            </View>
          </SectionBlock>
        ) : null}

        <View style={[styles.pad, styles.actions]}>
          <Button
            label={used ? `Added to your ${config.noun} brief` : `Use this design for my ${config.noun}`}
            variant={used ? 'quiet' : 'primary'}
            onPress={useDesign}
          />
          {used ? <Button label="Continue planning" onPress={plan} /> : null}
          <Button
            label="Explore similar designs"
            variant="quiet"
            onPress={() => router.push({ pathname: '/room/[id]', params: { id: String(room?.id ?? ''), type: design.type, style: design.style } })}
          />
        </View>

        {similar.length ? (
          <SectionBlock title="You may also like">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.similar}>
              {similar.map((s) => (
                <DesignCard key={s.id} design={s} config={config} width={260} />
              ))}
            </ScrollView>
          </SectionBlock>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  pad: { padding: screenGutter, gap: 10 },
  pad0: { paddingHorizontal: screenGutter, gap: 8 },
  back: { position: 'absolute', left: screenGutter, width: 44, height: 44, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  heart: { position: 'absolute', right: screenGutter },
  notice: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: radius.md, backgroundColor: colors.forestSoft },
  list: { marginHorizontal: screenGutter, borderRadius: radius.lg, backgroundColor: colors.surface, paddingHorizontal: 14 },
  row: { flexDirection: 'row', gap: 12, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  label: { width: '32%' },
  bullet: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  tick: { marginTop: 3 },
  element: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 60, padding: 12, borderRadius: radius.lg, backgroundColor: colors.surface },
  elementMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.forestSoft, alignItems: 'center', justifyContent: 'center' },
  actions: { marginTop: 24 },
  similar: { gap: 12, paddingHorizontal: screenGutter },
});
