import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { DesignPicture } from '@/components/room/DesignCard';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { HeartButton } from '@/components/ui/HeartButton';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import type { DesignEditorial, DesignHotspot, RoomConfig, RoomDesign, RoomElement } from '@/content/rooms/types';
import { serviceCatalog } from '@/content/serviceDetails';
import { colors, radius, screenGutter } from '@/theme';
import { CLOSE_UP_RATIO, cropAround } from '@/utils/cloudinary';

const PIN = 44;

/** A section heading in the editorial style: small label above a serif title. */
export function EditorialHeading({ eyebrow, title, body }: { eyebrow?: string; title: string; body?: string }) {
  return (
    <View style={styles.heading}>
      {eyebrow ? (
        <AppText variant="eyebrow" color={colors.clay}>
          {eyebrow}
        </AppText>
      ) : null}
      <AppText variant="h2" accessibilityRole="header">
        {title}
      </AppText>
      {body ? (
        <AppText variant="body" color={colors.inkSoft}>
          {body}
        </AppText>
      ) : null}
    </View>
  );
}

/** Full-width photo with the collection label, the title and the first few features over a gradient. */
export function EditorialHero({
  design,
  collection,
  width,
  height,
  top,
  saved,
  onToggleSaved,
  onBack,
}: {
  design: RoomDesign;
  collection: string;
  width: number;
  height: number;
  top: number;
  saved: boolean;
  onToggleSaved: () => void;
  onBack: () => void;
}) {
  return (
    <View>
      <DesignPicture design={design} width={width} height={height} />
      <LinearGradient colors={['rgba(10,20,15,0.35)', 'transparent', 'rgba(10,20,15,0.78)']} locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} pointerEvents="none" />
      <Pressable style={[styles.back, { top }]} onPress={onBack} accessibilityRole="button" accessibilityLabel="Back">
        <Feather name="arrow-left" size={20} color={colors.ink} />
      </Pressable>
      <HeartButton saved={saved} onToggle={onToggleSaved} style={[styles.heart, { top }]} />
      <View style={styles.heroText} pointerEvents="none">
        <AppText variant="eyebrow" color="rgba(255,255,255,0.85)">
          {collection} · {design.style}
        </AppText>
        <AppText variant="display" color={colors.white} accessibilityRole="header" style={styles.heroTitle}>
          {design.title}
        </AppText>
        <View style={styles.tags}>
          {design.features.slice(0, 3).map((f) => (
            <View key={f} style={styles.tag}>
              <AppText variant="caption" color={colors.white}>
                {f}
              </AppText>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

/** Three short numbered moments about why the design works. */
export function DesignStory({ moments }: { moments: { title: string; body: string }[] }) {
  return (
    <View>
      <EditorialHeading eyebrow="The thinking" title="Behind the design" />
      <View style={styles.story}>
        {moments.map((m, i) => (
          <View key={m.title} style={styles.moment}>
            <AppText variant="display" color={colors.clay} style={styles.momentNo}>
              {String(i + 1).padStart(2, '0')}
            </AppText>
            <View style={styles.flex}>
              <AppText variant="h3">{m.title}</AppText>
              <AppText variant="body" color={colors.inkSoft}>
                {m.body}
              </AppText>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

/** One large photo with numbered pins. Tapping a pin opens a panel under the photo; only one panel is open at a time. */
export function AnnotatedImage({
  design,
  config,
  hotspots,
  width,
  aspect = CLOSE_UP_RATIO,
  isAdded,
  onToggleElement,
}: {
  design: RoomDesign;
  config: RoomConfig;
  hotspots: DesignHotspot[];
  width: number;
  aspect?: number;
  isAdded: (elementId: string) => boolean;
  onToggleElement: (elementId: string) => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = hotspots.find((h) => h.id === openId);
  const height = Math.round(width / aspect);
  const element = open?.element ? config.elements.find((e) => e.id === open.element) : undefined;
  const service = element?.service ? serviceCatalog[element.service] : undefined;
  const added = open?.element ? isAdded(open.element) : false;

  return (
    <View>
      <EditorialHeading eyebrow="Tap a number" title="Explore the details" body="Each pin is a part of this kitchen you can bring into your own." />
      <View style={[styles.annotated, { width, height }]}>
        <DesignPicture design={design} width={width} height={height} />
        {hotspots.map((h, i) => {
          const active = h.id === openId;
          return (
            <Pressable
              key={h.id}
              style={[styles.pinHit, { left: h.x * width - PIN / 2, top: h.y * height - PIN / 2 }]}
              onPress={() => setOpenId(active ? null : h.id)}
              accessibilityRole="button"
              accessibilityLabel={`${h.title}, detail ${i + 1} of ${hotspots.length}`}
              accessibilityState={{ selected: active }}
            >
              <View style={[styles.pin, active && styles.pinActive]}>
                <AppText variant="captionStrong" color={active ? colors.white : colors.forestDeep}>
                  {i + 1}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>

      {open ? (
        <View style={styles.panel} accessibilityLiveRegion="polite">
          <PanelImage design={design} hotspot={open} width={width - screenGutter * 2} />
          <View style={styles.panelBody}>
            <AppText variant="h3">{open.title}</AppText>
            <AppText variant="body" color={colors.inkSoft}>
              {open.body}
            </AppText>
            <AppText variant="caption" color={colors.inkMuted}>
              Finish: {open.finish}
            </AppText>
            <AppText variant="caption" color={colors.inkSoft}>
              Why it is here: {open.purpose}
            </AppText>
            {service ? (
              <AppText variant="captionStrong" color={colors.forest}>
                Grihvasu service: {service.name}
              </AppText>
            ) : null}
            {open.element && element?.work ? (
              <Button
                label={added ? 'Added to my brief' : 'Add to my brief'}
                variant={added ? 'quiet' : 'primary'}
                onPress={() => onToggleElement(open.element as string)}
              />
            ) : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

/** The close-up for a hotspot: a crop of the same hosted photo. */
function PanelImage({ design, hotspot, width }: { design: RoomDesign; hotspot: DesignHotspot; width: number }) {
  if (!design.image) return null;
  const height = Math.round(width / CLOSE_UP_RATIO);
  const src = cropAround(design.image, { ...hotspot.crop, width });
  return <RemoteImage src={src} width={width} height={height} style={[styles.closeUp, { width, height }]} accessibilityLabel={`Close-up of ${hotspot.title}`} />;
}

/** The palette as a board: a swatch row, then one labelled cell per specification. */
export function MaterialBoard({ design }: { design: RoomDesign }) {
  return (
    <View>
      <EditorialHeading eyebrow="Materials" title="Design palette" />
      <View style={styles.swatches}>
        {design.swatches.map((c) => (
          <View key={c} style={[styles.swatch, { backgroundColor: c }]} accessibilityLabel={`Colour ${c}`} />
        ))}
      </View>
      <View style={styles.cells}>
        {design.details.map((row) => (
          <View key={row.label} style={styles.cell}>
            <AppText variant="eyebrow" color={colors.clay} style={styles.cellLabel}>
              {row.label}
            </AppText>
            <AppText variant="caption" color={colors.inkSoft}>
              {row.value}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

/** One tile per element the design uses, with an add/remove toggle for the brief. */
export function ElementTiles({
  design,
  config,
  elements,
  hotspots,
  elementPhotos,
  isAdded,
  onToggleElement,
  onOpenService,
}: {
  design: RoomDesign;
  config: RoomConfig;
  elements: RoomElement[];
  hotspots: DesignHotspot[];
  elementPhotos?: DesignEditorial['elementPhotos'];
  isAdded: (elementId: string) => boolean;
  onToggleElement: (elementId: string) => void;
  onOpenService: (serviceKey: string) => void;
}) {
  const [noteFor, setNoteFor] = useState<string | null>(null);
  if (!elements.length) return null;
  return (
    <View>
      <EditorialHeading eyebrow="Make it yours" title="Bring this look into your home" body={`Pick the parts you want. They go into your ${config.noun} brief.`} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tiles}>
        {elements.map((e) => {
          const svc = e.service ? serviceCatalog[e.service] : undefined;
          const spot = hotspots.find((h) => h.element === e.id);
          const photo = elementPhotos?.[e.id];
          const tileSrc = spot && design.image ? cropAround(design.image, { ...spot.crop, width: 200 }) : photo ? cropAround(photo.src, { ...photo.crop, width: 200 }) : null;
          const added = isAdded(e.id);
          const service = e.service;
          return (
            <View key={e.id} style={styles.tile}>
              {tileSrc ? (
                <RemoteImage src={tileSrc} width={200} height={120} style={styles.tileImg} />
              ) : (
                <View style={[styles.tileImg, styles.tileIcon]}>
                  <Feather name={e.icon} size={26} color={colors.forest} />
                </View>
              )}
              <View style={styles.tileBody}>
                <AppText variant="bodyStrong" numberOfLines={2}>
                  {e.label}
                </AppText>
                <Pressable
                  onPress={() => (service ? onOpenService(service) : undefined)}
                  accessibilityRole={service ? 'link' : 'text'}
                  accessibilityLabel={svc ? `Open ${svc.name} service` : e.label}
                  style={styles.tileLink}
                >
                  <AppText variant="caption" color={colors.inkSoft} numberOfLines={2}>
                    {svc ? `${svc.name} →` : e.blurb}
                  </AppText>
                </Pressable>
                {e.note ? (
                  <Pressable onPress={() => setNoteFor(noteFor === e.id ? null : e.id)} accessibilityRole="button" accessibilityLabel={`Good to know about ${e.label}`} style={styles.tileLink}>
                    <AppText variant="captionStrong" color={colors.forest}>
                      Good to know {noteFor === e.id ? '−' : '+'}
                    </AppText>
                  </Pressable>
                ) : null}
                {e.note && noteFor === e.id ? (
                  <AppText variant="caption" color={colors.inkMuted}>
                    {e.note}
                  </AppText>
                ) : null}
                {e.work ? (
                  <Button label={added ? 'Added' : 'Add to my brief'} variant={added ? 'quiet' : 'primary'} onPress={() => onToggleElement(e.id)} />
                ) : null}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

/** The conversion moment: use the design, save it, or carry on planning. Also holds the "this is a reference" notice. */
export function UseDesignBlock({
  noun,
  used,
  saved,
  notice,
  onUse,
  onToggleSaved,
  onPlan,
}: {
  noun: string;
  used: boolean;
  saved: boolean;
  notice: string;
  onUse: () => void;
  onToggleSaved: () => void;
  onPlan: () => void;
}) {
  return (
    <View style={styles.useBlock}>
      <AppText variant="h2" accessibilityRole="header">
        Could this be your {noun}?
      </AppText>
      <AppText variant="body" color={colors.inkSoft}>
        Add it to your brief and Grihvasu’s professional will adapt it to your room and budget.
      </AppText>
      <Button label={used ? `Added to your ${noun} brief` : `Use this design for my ${noun}`} variant={used ? 'quiet' : 'primary'} onPress={onUse} />
      {used ? <Button label="Continue planning" onPress={onPlan} /> : null}
      <Button label={saved ? 'Saved to My Inspirations' : 'Save to My Inspirations'} variant="quiet" onPress={onToggleSaved} />
      <View style={styles.notice}>
        <Feather name="info" size={16} color={colors.forest} />
        <AppText variant="caption" color={colors.inkSoft} style={styles.flex}>
          {notice}
        </AppText>
      </View>
    </View>
  );
}

/** A compact bar with the main action, shown once the hero has scrolled away. */
export function StickyUseBar({ visible, noun, used, bottom, onUse, onPlan }: { visible: boolean; noun: string; used: boolean; bottom: number; onUse: () => void; onPlan: () => void }) {
  if (!visible) return null;
  return (
    <View style={[styles.sticky, { paddingBottom: bottom + 10 }]}>
      <Button
        label={used ? 'Continue planning' : `Use this design for my ${noun}`}
        onPress={used ? onPlan : onUse}
        style={styles.flex}
      />
    </View>
  );
}

/** Floating summary of what the customer has put in their brief so far, with a way to carry on planning. Hidden while it is empty. */
export function BriefBar({ designs, parts, bottom, onOpen }: { designs: number; parts: number; bottom: number; onOpen: () => void }) {
  if (!designs && !parts) return null;
  const summary = [designs ? `${designs} ${designs === 1 ? 'design' : 'designs'}` : null, parts ? `${parts} ${parts === 1 ? 'part' : 'parts'}` : null].filter(Boolean).join(' · ');
  return (
    <Pressable style={[styles.briefBar, { bottom }]} onPress={onOpen} accessibilityRole="button" accessibilityLabel={`My Design Brief, ${summary}. Continue planning`}>
      <Feather name="clipboard" size={18} color={colors.white} />
      <View style={styles.flex}>
        <AppText variant="captionStrong" color={colors.white}>
          My Design Brief
        </AppText>
        <AppText variant="caption" color="rgba(255,255,255,0.8)">
          {summary}
        </AppText>
      </View>
      <AppText variant="captionStrong" color={colors.white}>
        Continue →
      </AppText>
    </Pressable>
  );
}

/** Larger, image-led tiles for "Keep exploring". */
export function ExploreTile({ design, typeLabel, width, onPress }: { design: RoomDesign; typeLabel: string; width: number; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${design.title}, ${design.style}`} style={{ width }}>
      <View style={styles.exploreImg}>
        <DesignPicture design={design} width={width} height={Math.round(width * 1.15)} />
      </View>
      <AppText variant="h3" numberOfLines={2} style={styles.exploreTitle}>
        {design.title}
      </AppText>
      <AppText variant="captionStrong" color={colors.clay}>
        {typeLabel} · {design.style}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  heading: { paddingHorizontal: screenGutter, paddingTop: 32, paddingBottom: 14, gap: 6 },
  back: { position: 'absolute', left: screenGutter, width: 44, height: 44, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  heart: { position: 'absolute', right: screenGutter },
  heroText: { position: 'absolute', left: screenGutter, right: screenGutter, bottom: 24, gap: 8 },
  heroTitle: { fontSize: 34, lineHeight: 40 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.2)' },
  story: { paddingHorizontal: screenGutter, gap: 22 },
  moment: { flexDirection: 'row', gap: 14 },
  momentNo: { width: 44 },
  annotated: { marginHorizontal: screenGutter, alignSelf: 'center', overflow: 'hidden', borderRadius: radius.lg },
  pinHit: { position: 'absolute', width: PIN, height: PIN, alignItems: 'center', justifyContent: 'center' },
  pin: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.95)', borderWidth: 2, borderColor: colors.forest, alignItems: 'center', justifyContent: 'center' },
  pinActive: { backgroundColor: colors.forest, borderColor: colors.white },
  panel: { marginHorizontal: screenGutter, marginTop: 12, padding: screenGutter, borderRadius: radius.lg, backgroundColor: colors.surface, gap: 12 },
  closeUp: { borderRadius: radius.md },
  panelBody: { gap: 8 },
  swatches: { flexDirection: 'row', gap: 8, paddingHorizontal: screenGutter, marginBottom: 14 },
  swatch: { flex: 1, height: 48, borderRadius: radius.sm, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  cells: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: screenGutter, gap: 10 },
  cell: { width: '48.5%', padding: 12, borderRadius: radius.md, backgroundColor: colors.surface, gap: 4 },
  cellLabel: { fontSize: 10 },
  tiles: { gap: 12, paddingHorizontal: screenGutter },
  tile: { width: 220, borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden' },
  tileImg: { width: '100%', height: 120 },
  tileIcon: { backgroundColor: colors.forestSoft, alignItems: 'center', justifyContent: 'center' },
  tileBody: { padding: 12, gap: 6 },
  tileLink: { minHeight: 32, justifyContent: 'center' },
  useBlock: { marginTop: 36, marginHorizontal: screenGutter, padding: 20, borderRadius: radius.xl, backgroundColor: colors.forestSoft, gap: 12 },
  notice: { flexDirection: 'row', gap: 10, paddingTop: 4 },
  sticky: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', paddingHorizontal: screenGutter, paddingTop: 10, backgroundColor: colors.bg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  briefBar: { position: 'absolute', left: screenGutter, right: screenGutter, minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.forestDeep },
  exploreImg: { borderRadius: radius.lg, overflow: 'hidden' },
  exploreTitle: { marginTop: 10 },
});
