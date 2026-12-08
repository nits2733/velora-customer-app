import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { serviceCatalog } from '@/content/serviceDetails';
import type { ServiceConfig } from '@/content/serviceDetails/types';
import { colors, radius, screenGutter, shadow } from '@/theme';

export function SectionBlock({ eyebrow, title, children }: { eyebrow?: string; title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.head}>
        {eyebrow ? (
          <AppText variant="eyebrow" color={colors.clay}>
            {eyebrow}
          </AppText>
        ) : null}
        <AppText variant="h2" accessibilityRole="header">
          {title}
        </AppText>
      </View>
      {children}
    </View>
  );
}

function Bullets({ items, icon, tint }: { items: string[]; icon: keyof typeof Feather.glyphMap; tint: string }) {
  return (
    <View style={styles.bullets}>
      {items.map((t) => (
        <View key={t} style={styles.bullet}>
          <Feather name={icon} size={16} color={tint} style={styles.bulletIcon} />
          <AppText variant="body" color={colors.inkSoft} style={styles.flex}>
            {t}
          </AppText>
        </View>
      ))}
    </View>
  );
}

/** A warning that must not be missed, for example urgent electrical hazards. */
export function SafetyNotice({ text, flush }: { text: string; flush?: boolean }) {
  return (
    <View style={[styles.safety, flush && styles.safetyFlush]} accessibilityRole="alert">
      <Feather name="alert-triangle" size={18} color={colors.danger} />
      <View style={styles.flex}>
        <AppText variant="captionStrong" color={colors.danger}>
          In an emergency
        </AppText>
        <AppText variant="caption" color={colors.ink}>
          {text}
        </AppText>
      </View>
    </View>
  );
}

/** What the service covers, what can be added, what can be customised, and what it does not cover. */
export function WhatsIncluded({ config }: { config: ServiceConfig }) {
  const { width } = useWindowDimensions();
  const cardW = Math.min(280, width * 0.72);
  if (!config.included.length) return null;
  return (
    <SectionBlock eyebrow="Before you request" title="What is included">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hRow}>
        {config.included.map((i) => (
          <View key={i.title} style={[styles.incCard, { width: cardW }]}>
            {i.image ? <RemoteImage src={i.image} width={cardW} height={120} style={styles.incImage} /> : null}
            <View style={styles.incBody}>
              <AppText variant="h3">{i.title}</AppText>
              <AppText variant="caption" color={colors.inkSoft}>
                {i.body}
              </AppText>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.cols}>
        {config.addOns.length ? (
          <View style={styles.panel}>
            <AppText variant="h3">Optional add-ons</AppText>
            <Bullets items={config.addOns} icon="plus-circle" tint={colors.forest} />
          </View>
        ) : null}
        {config.customisation.length ? (
          <View style={styles.panel}>
            <AppText variant="h3">You can customise</AppText>
            <Bullets items={config.customisation} icon="sliders" tint={colors.forest} />
          </View>
        ) : null}
        {config.exclusions.length ? (
          <View style={[styles.panel, styles.panelMuted]}>
            <AppText variant="h3">Good to know</AppText>
            <Bullets items={config.exclusions} icon="info" tint={colors.clay} />
          </View>
        ) : null}
      </View>
    </SectionBlock>
  );
}

/** Explains what moves the quotation. It never shows a price or an estimate: only the professional's quotation is a price. */
export function PricingGuidance({ config }: { config: ServiceConfig }) {
  return (
    <SectionBlock eyebrow="Pricing" title="How your quotation is worked out">
      <View style={styles.panel}>
        <AppText variant="body" color={colors.inkSoft}>
          Velora does not publish fixed prices because every home is different. These are the things that change the cost:
        </AppText>
        <View style={styles.table} accessibilityRole="list">
          {config.pricingFactors.map((f, i) => (
            <View key={f.factor} style={[styles.factorRow, i > 0 && styles.factorBorder]} accessible accessibilityLabel={`${f.factor}. ${f.meaning}`}>
              <AppText variant="captionStrong" style={styles.factor}>
                {f.factor}
              </AppText>
              <AppText variant="caption" color={colors.inkSoft} style={styles.meaning}>
                {f.meaning}
              </AppText>
            </View>
          ))}
        </View>
        {config.pricingNote ? (
          <AppText variant="caption" color={colors.inkSoft}>
            {config.pricingNote}
          </AppText>
        ) : null}
        <View style={styles.note}>
          <Feather name="file-text" size={16} color={colors.forest} />
          <View style={styles.flex}>
            <AppText variant="captionStrong" color={colors.forestDeep}>
              {config.quoteSummary}
            </AppText>
            <AppText variant="caption" color={colors.inkSoft}>
              It clearly separates included work, optional items and exclusions, so there are no surprises. You can accept or decline it.
            </AppText>
          </View>
        </View>
      </View>
    </SectionBlock>
  );
}

export function ProjectTimeline({ config }: { config: ServiceConfig }) {
  return (
    <SectionBlock eyebrow="How it works" title="From request to handover">
      <View style={styles.timeline}>
        {config.timeline.map((s, i) => (
          <View key={s.title} style={styles.step} accessible accessibilityLabel={`Step ${i + 1}. ${s.title}. ${s.body}`}>
            <View style={styles.rail}>
              <View style={styles.num}>
                <AppText variant="captionStrong" color={colors.white}>
                  {i + 1}
                </AppText>
              </View>
              {i < config.timeline.length - 1 ? <View style={styles.line} /> : null}
            </View>
            <View style={styles.stepCopy}>
              <AppText variant="bodyStrong">{s.title}</AppText>
              <AppText variant="caption" color={colors.inkSoft}>
                {s.body}
              </AppText>
            </View>
          </View>
        ))}
      </View>
    </SectionBlock>
  );
}

export function RelatedServices({ config, resolveRoute }: { config: ServiceConfig; resolveRoute: (key: string) => string | null }) {
  const items = config.related
    .map((key) => ({ key, service: serviceCatalog[key], route: resolveRoute(key) }))
    .filter((r): r is { key: string; service: ServiceConfig; route: string } => !!r.service && !!r.route);
  if (!items.length) return null;
  return (
    <SectionBlock title="You may also need">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hRow}>
        {items.map(({ key, service, route }) => (
          <Pressable
            key={key}
            style={styles.related}
            onPress={() => router.push({ pathname: '/service/[id]', params: { id: route } })}
            accessibilityRole="link"
            accessibilityLabel={service.name}
          >
            <View style={styles.relatedIcon}>
              <Feather name={service.icon} size={18} color={colors.forest} />
            </View>
            <AppText variant="captionStrong">{service.name}</AppText>
          </Pressable>
        ))}
      </ScrollView>
    </SectionBlock>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  section: { gap: 14, marginTop: 32 },
  head: { gap: 2, paddingHorizontal: screenGutter },
  hRow: { gap: 12, paddingHorizontal: screenGutter },
  incCard: { borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  incImage: { width: '100%', height: 120 },
  incBody: { padding: 14, gap: 4 },
  cols: { gap: 12, paddingHorizontal: screenGutter },
  panel: { padding: 16, gap: 12, borderRadius: radius.lg, backgroundColor: colors.surface, marginHorizontal: screenGutter, ...shadow.card },
  panelMuted: { backgroundColor: colors.surfaceMuted, shadowOpacity: 0, elevation: 0 },
  bullets: { gap: 8 },
  bullet: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  bulletIcon: { marginTop: 3 },
  table: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  factorRow: { flexDirection: 'row', gap: 12, padding: 12 },
  factorBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  factor: { width: '34%' },
  meaning: { flex: 1 },
  safety: { flexDirection: 'row', gap: 10, marginHorizontal: screenGutter, marginTop: 24, padding: 14, borderRadius: radius.md, backgroundColor: colors.dangerSoft },
  safetyFlush: { marginHorizontal: 0, marginTop: 0 },
  note: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: radius.md, backgroundColor: colors.forestSoft },
  timeline: { paddingHorizontal: screenGutter },
  step: { flexDirection: 'row', gap: 14 },
  rail: { alignItems: 'center', width: 28 },
  num: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.forest, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, width: 2, backgroundColor: colors.border, marginVertical: 2 },
  stepCopy: { flex: 1, gap: 2, paddingBottom: 18 },
  related: { width: 128, padding: 14, gap: 10, borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.card },
  relatedIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.forestSoft, alignItems: 'center', justifyContent: 'center' },
});
