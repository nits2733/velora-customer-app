import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import { SectionBlock } from '@/components/serviceDetail/ServiceSections';
import { AppText } from '@/components/ui/AppText';
import { Chip } from '@/components/ui/Chip';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { servicesFor } from '@/content/inspirationServices';
import { useCategories } from '@/hooks/useCategories';
import { useExploreDesigns } from '@/hooks/useExploreApi';
import { useServices } from '@/hooks/useServices';
import { colors, radius, screenGutter, shadow } from '@/theme';
import type { MaterialDetail } from '@/types/explore';
import { ADAPT_MODES, type AdaptMode } from '@/utils/designRequest';

/** "Why it works": short points about the design. Only shown when there are some. */
export function WhyItWorks({ points }: { points: readonly string[] }) {
  if (!points.length) return null;
  return (
    <SectionBlock eyebrow="Why it works" title="What makes this design">
      <View style={styles.pointGrid}>
        {points.map((p) => (
          <View key={p} style={styles.point} accessible accessibilityLabel={p}>
            <View style={styles.pointIcon}>
              <Feather name="check" size={16} color={colors.forest} />
            </View>
            <AppText variant="bodyStrong">{p}</AppText>
          </View>
        ))}
      </View>
    </SectionBlock>
  );
}

/**
 * What the design is made of. The names come from the admin's materials text and their detail notes; tapping a material that has
 * notes opens its card (finish, description, suitability, alternative). Without any notes it is a plain list of pills.
 */
export function MaterialsList({ items, details = [] }: { items: readonly string[]; details?: readonly MaterialDetail[] }) {
  const names = useMemo(() => {
    const seen = new Set<string>();
    return [...details.map((d) => d.name), ...items].filter((n) => !seen.has(n.toLowerCase()) && seen.add(n.toLowerCase()));
  }, [items, details]);
  const [picked, setPicked] = useState<string | null>(null);
  if (!names.length) return null;
  const find = (n: string) => details.find((d) => d.name.toLowerCase() === n.toLowerCase());
  const current = picked ?? details[0]?.name ?? null;
  const detail = current ? find(current) : undefined;
  if (!details.length) {
    return (
      <SectionBlock eyebrow="Materials & finish" title="What it is made of">
        <View style={styles.pills}>
          {names.map((m) => (
            <View key={m} style={styles.pill}>
              <AppText variant="captionStrong" color={colors.forestDeep}>
                {m}
              </AppText>
            </View>
          ))}
        </View>
      </SectionBlock>
    );
  }
  return (
    <SectionBlock eyebrow="Material & finish" title="What it is made of">
      <View style={styles.pad}>
        <AppText variant="eyebrow" color={colors.inkMuted}>
          TAP TO INSPECT
        </AppText>
        <View style={styles.pillsFlush}>
          {names.map((n) => (
            <Chip key={n} label={n} selected={current?.toLowerCase() === n.toLowerCase()} onPress={() => setPicked(n)} />
          ))}
        </View>
        {detail ? (
          <View style={styles.detailCard} accessibilityLiveRegion="polite">
            <View style={styles.detailHead}>
              <AppText variant="bodyStrong" style={styles.flex}>
                {detail.name}
              </AppText>
              {detail.finish ? (
                <View style={styles.finish}>
                  <AppText variant="caption" color={colors.inkSoft}>
                    {detail.finish}
                  </AppText>
                </View>
              ) : null}
            </View>
            {detail.description ? (
              <AppText variant="body" color={colors.inkSoft}>
                {detail.description}
              </AppText>
            ) : null}
            {detail.suitability || detail.alternative ? (
              <View style={styles.detailCols}>
                {detail.suitability ? (
                  <View style={styles.flex}>
                    <AppText variant="eyebrow" color={colors.inkMuted}>
                      SUITABILITY
                    </AppText>
                    <AppText variant="caption" color={colors.inkSoft}>
                      {detail.suitability}
                    </AppText>
                  </View>
                ) : null}
                {detail.alternative ? (
                  <View style={styles.flex}>
                    <AppText variant="eyebrow" color={colors.inkMuted}>
                      ALTERNATIVE IDEA
                    </AppText>
                    <AppText variant="caption" color={colors.inkSoft}>
                      {detail.alternative}
                    </AppText>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    </SectionBlock>
  );
}

interface AdaptProps {
  mode: AdaptMode;
  onMode: (m: AdaptMode) => void;
  elements: readonly string[];
  picked: readonly string[];
  onToggle: (e: string) => void;
  notes: string;
  onNotes: (t: string) => void;
}

/** How the customer wants to adapt the design. It travels with the request as an instruction; nothing is sent until they request. */
export function AdaptBlock({ mode, onMode, elements, picked, onToggle, notes, onNotes }: AdaptProps) {
  return (
    <SectionBlock eyebrow="Make it yours" title="Make this design yours">
      <View style={styles.pad}>
        <AppText variant="caption" color={colors.inkSoft}>
          Tailor this inspiration to your space and preferences.
        </AppText>
        <AppText variant="captionStrong">How would you like to adapt it?</AppText>
        <View style={styles.pills}>
          {ADAPT_MODES.map((m) => (
            <Chip key={m.id} label={m.label} selected={mode === m.id} onPress={() => onMode(m.id)} />
          ))}
        </View>
        {elements.length ? (
          <>
            <AppText variant="captionStrong">Elements to include</AppText>
            <View style={styles.pills}>
              {elements.map((e) => (
                <Chip key={e} label={e} selected={picked.includes(e)} onPress={() => onToggle(e)} />
              ))}
            </View>
          </>
        ) : null}
        <AppText variant="captionStrong">Space notes (optional)</AppText>
        <TextInput
          value={notes}
          onChangeText={onNotes}
          placeholder="e.g. 4ft x 9ft east-facing balcony, morning sun"
          placeholderTextColor={colors.inkMuted}
          multiline
          style={styles.notes}
          accessibilityLabel="Space notes"
        />
        <View style={styles.assure}>
          <Feather name="shield" size={18} color={colors.forest} />
          <AppText variant="caption" color={colors.inkSoft} style={styles.flex}>
            Grihvasu manages professional assignment, quotation coordination and supervisor-led quality verification.
          </AppText>
        </View>
      </View>
    </SectionBlock>
  );
}

/** More of the admin's designs from the same room or service, opening each by its backend id. Hidden when there are none. */
export function RelatedDesigns({ categoryId, excludeId }: { categoryId: number | null; excludeId: number }) {
  const { width } = useWindowDimensions();
  const query = useExploreDesigns({ category: categoryId ?? undefined, sortBy: 'curated' }, categoryId !== null);
  const items = useMemo(() => (query.data?.pages.flatMap((p) => p.content) ?? []).filter((d) => d.id !== excludeId).slice(0, 8), [query.data, excludeId]);
  if (!items.length) return null;
  const w = Math.round(Math.min(width, 700) * 0.6);
  return (
    <SectionBlock eyebrow="Keep exploring" title="Related inspiration">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail}>
        {items.map((d) => (
          <Pressable
            key={d.id}
            style={[styles.related, { width: w }]}
            onPress={() => router.push({ pathname: '/design/[id]', params: { id: String(d.id) } })}
            accessibilityRole="link"
            accessibilityLabel={`${d.title}. ${d.categoryName}`}
          >
            <RemoteImage src={d.coverImageUrl} width={w} height={130} style={{ width: w, height: 130 }} />
            <View style={styles.relatedBody}>
              <AppText variant="bodyStrong" numberOfLines={2}>
                {d.title}
              </AppText>
              <AppText variant="caption" color={colors.inkSoft} numberOfLines={1}>
                {[d.styleTags[0], d.categoryName].filter(Boolean).join(' · ')}
              </AppText>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </SectionBlock>
  );
}

/** The Grihvasu services this design involves. Only services in the live catalogue are shown, so each one opens a real page. */
export function RelevantServices({ room, text }: { room: string; text: string }) {
  const categories = useCategories();
  const { services } = useServices(categories.data);
  const involved = useMemo(() => servicesFor({ room, text }, 4).flatMap((n) => services.find((s) => s.name.toLowerCase() === n) ?? []), [room, text, services]);
  if (!involved.length) return null;
  return (
    <View style={styles.services}>
      <AppText variant="eyebrow" color={colors.inkMuted}>
        RELEVANT GRIHVASU SERVICES
      </AppText>
      <View style={styles.pills}>
        {involved.map((s) => (
          <Pressable key={s.id} style={styles.service} onPress={() => router.push({ pathname: '/service/[id]', params: { id: String(s.id) } })} accessibilityRole="link" accessibilityLabel={`${s.name} service`}>
            <AppText variant="captionStrong">{s.name}</AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pad: { paddingHorizontal: screenGutter, gap: 10 },
  pointGrid: { paddingHorizontal: screenGutter, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  point: { flexGrow: 1, flexBasis: '45%', gap: 8, padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  pointIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.forestSoft, alignItems: 'center', justifyContent: 'center' },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: screenGutter },
  pill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.forestSoft },
  pillsFlush: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  detailCard: { gap: 10, padding: 16, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  detailHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  finish: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: colors.surfaceMuted },
  detailCols: { flexDirection: 'row', gap: 16 },
  notes: { minHeight: 76, padding: 12, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, color: colors.ink, textAlignVertical: 'top' },
  assure: { flexDirection: 'row', gap: 10, alignItems: 'center', padding: 14, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted },
  rail: { gap: 12, paddingHorizontal: screenGutter },
  related: { borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  relatedBody: { padding: 12, gap: 2 },
  services: { paddingHorizontal: screenGutter, gap: 8, marginTop: 4 },
  service: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.surfaceMuted },
});
