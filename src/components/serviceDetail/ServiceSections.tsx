import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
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

/** A row that is closed until tapped. The detail stays one tap away instead of filling the page. */
function Fold({ title, hint, children, flush }: { title: string; hint?: string; children: ReactNode; flush?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={[styles.fold, flush && styles.foldFlush]}>
      <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={title} style={styles.foldHead}>
        <View style={styles.flex}>
          <AppText variant="bodyStrong">{title}</AppText>
          {!open && hint ? (
            <AppText variant="caption" color={colors.inkSoft} numberOfLines={1}>
              {hint}
            </AppText>
          ) : null}
        </View>
        <Feather name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.inkSoft} />
      </Pressable>
      {open ? <View style={styles.foldBody}>{children}</View> : null}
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
              <AppText variant="caption" color={colors.inkSoft} numberOfLines={3}>
                {i.body}
              </AppText>
            </View>
          </View>
        ))}
      </ScrollView>

      <View>
        <View style={styles.folds}>
          {config.addOns.length ? (
            <Fold title="Optional add-ons" hint={config.addOns.join(' · ')} flush>
              <Bullets items={config.addOns} icon="plus-circle" tint={colors.forest} />
            </Fold>
          ) : null}
          {config.customisation.length ? (
            <Fold title="You can customise" hint={config.customisation.join(' · ')} flush>
              <Bullets items={config.customisation} icon="sliders" tint={colors.forest} />
            </Fold>
          ) : null}
          {config.exclusions.length ? (
            <Fold title="Good to know" hint={config.exclusions[0]} flush>
              <Bullets items={config.exclusions} icon="info" tint={colors.clay} />
            </Fold>
          ) : null}
        </View>
      </View>
    </SectionBlock>
  );
}

/** Explains what moves the quotation. It never shows a price or an estimate: only the professional's quotation is a price. */
export function PricingGuidance({ config }: { config: ServiceConfig }) {
  return (
    <SectionBlock eyebrow="Pricing" title="How your quotation is worked out">
      <View style={styles.folds}>
        <AppText variant="body" color={colors.inkSoft}>
          Grihvasu does not publish fixed prices because every home is different.
        </AppText>
        <Fold title="What changes the cost" hint={config.pricingFactors.map((f) => f.factor).join(' · ')} flush>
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
        </Fold>
        <View style={styles.note}>
          <Feather name="file-text" size={16} color={colors.forest} />
          <AppText variant="captionStrong" color={colors.forestDeep} style={styles.flex}>
            {config.quoteSummary}
          </AppText>
        </View>
      </View>
    </SectionBlock>
  );
}

/**
 * How a request runs, in four stages. They are the same for every service and match the managed model: you send the request,
 * Grihvasu reviews it and assigns a professional, you decide on the quotation, then the work is done and checked.
 */
export const REQUEST_STAGES: { title: string; body: string; icon: keyof typeof Feather.glyphMap }[] = [
  { title: 'Share your request', body: 'Tell us what you need, where and when.', icon: 'edit-3' },
  { title: 'Grihvasu plans it', body: 'We review it and assign a suitable professional.', icon: 'user-check' },
  { title: 'You decide', body: 'Get an itemised quotation, then accept or decline.', icon: 'file-text' },
  { title: 'We deliver', body: 'The work is carried out and checked before handover.', icon: 'check-circle' },
];

export function ProjectTimeline() {
  return (
    <SectionBlock eyebrow="How it works" title="From request to handover">
      <View style={styles.stages} accessibilityRole="list">
        {REQUEST_STAGES.map((stage, i) => (
          <View key={stage.title} style={styles.stage} accessible accessibilityLabel={`Step ${i + 1}. ${stage.title}. ${stage.body}`}>
            <View style={styles.stageTop}>
              <View style={styles.stageIcon}>
                <Feather name={stage.icon} size={18} color={colors.forest} />
              </View>
              <AppText variant="eyebrow" color={colors.clay}>
                Step {i + 1}
              </AppText>
            </View>
            <AppText variant="bodyStrong">{stage.title}</AppText>
            <AppText variant="caption" color={colors.inkSoft}>
              {stage.body}
            </AppText>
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
  folds: { gap: 8, paddingHorizontal: screenGutter },
  fold: { borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.card },
  foldFlush: { marginHorizontal: 0 },
  foldHead: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56, paddingHorizontal: 16, paddingVertical: 8 },
  foldBody: { gap: 10, paddingHorizontal: 16, paddingBottom: 16 },
  stages: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: screenGutter },
  stage: { flexGrow: 1, flexBasis: '47%', minWidth: 150, gap: 4, padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.card },
  stageTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  stageIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.forestSoft, alignItems: 'center', justifyContent: 'center' },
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
  related: { width: 128, padding: 14, gap: 10, borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.card },
  relatedIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.forestSoft, alignItems: 'center', justifyContent: 'center' },
});
