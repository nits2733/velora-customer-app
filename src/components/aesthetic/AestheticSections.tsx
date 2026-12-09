import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { DesignPicture } from '@/components/room/DesignCard';
import { AestheticPicture } from './AestheticPicture';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { aesthetics, type Aesthetic } from '@/content/aesthetics';
import type { Category } from '@/types/api';
import { colors, radius, screenGutter, shadow } from '@/theme';
import { roomApplications } from '@/utils/aestheticBrief';

/**
 * "Is this your kind of home?" in a glance: what you would see at home as short labels, and one line each for who it suits and
 * who may prefer another style. The fuller explanations stay on each label for screen readers.
 */
export function FitSection({ aesthetic }: { aesthetic: Aesthetic }) {
  return (
    <View style={styles.list}>
      <View style={styles.notices} accessibilityRole="list">
        {aesthetic.notice.map((row) => (
          <View key={row.what} style={styles.notice} accessible accessibilityLabel={`${row.what}. ${row.means}`}>
            <Feather name={row.icon} size={16} color={colors.forest} />
            <AppText variant="captionStrong" style={styles.flex}>
              {row.what}
            </AppText>
          </View>
        ))}
      </View>
      <View style={styles.fit}>
        <FitLine tone="good" text={aesthetic.fit.good[0]} />
        <FitLine tone="consider" text={aesthetic.fit.consider[0]} />
      </View>
    </View>
  );
}

function FitLine({ tone, text }: { tone: 'good' | 'consider'; text: string }) {
  const good = tone === 'good';
  return (
    <View style={styles.fitRow} accessible accessibilityLabel={`${good ? 'Good fit' : 'Consider'}. ${text}`}>
      <View style={[styles.fitTag, good ? styles.fitGood : styles.fitConsider]}>
        <Feather name={good ? 'check' : 'alert-circle'} size={12} color={good ? colors.forestDeep : colors.amber} />
        <AppText variant="captionStrong" color={good ? colors.forestDeep : colors.amber}>
          {good ? 'Good fit' : 'Consider'}
        </AppText>
      </View>
      <AppText variant="caption" color={colors.inkSoft} style={styles.flex}>
        {text}
      </AppText>
    </View>
  );
}

/**
 * What each room could look like: the changes you would see, who it suits and, when the gallery has enough designs, a link to
 * them. The design count comes from the real room galleries. Tapping through opens that room with this style already chosen.
 */
export function RoomApplications({ aesthetic, categories }: { aesthetic: Aesthetic; categories: Category[] }) {
  const open = (room: string, style: string | undefined) => {
    const category = categories.find((c) => c.serviceGroup === 'HOME_PROJECT' && c.name === room);
    if (!category) return;
    router.push({ pathname: '/room/[id]', params: style ? { id: String(category.id), style } : { id: String(category.id) } });
  };

  return (
    <View style={styles.list}>
      {roomApplications(aesthetic).map((r) => (
        <View key={r.room} style={styles.room} accessible={false}>
          <View style={styles.roomHead}>
            <View style={styles.flex}>
              <AppText variant="h3">
                {aesthetic.short} {r.room}
              </AppText>
              <AppText variant="caption" color={colors.inkSoft} numberOfLines={2}>
                {r.looks.length ? r.looks.slice(0, 3).map((l) => l.replace(/.$/, '')).join(' · ') : r.blurb}
              </AppText>
            </View>
            <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {aesthetic.palette.slice(0, 4).map((c) => (
                <View key={c} style={[styles.dot, { backgroundColor: c }]} />
              ))}
            </View>
          </View>
          {r.designs.length || r.image ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.designs}>
              {r.designs.map((d) => (
                <Pressable
                  key={d.id}
                  style={styles.design}
                  onPress={() => router.push({ pathname: '/room/design/[id]', params: { id: d.id } })}
                  accessibilityRole="link"
                  accessibilityLabel={`${d.title}. View details`}
                >
                  <DesignPicture design={d} width={210} height={132} />
                  <View style={styles.designBody}>
                    <AppText variant="bodyStrong" numberOfLines={2} style={styles.designTitle}>
                      {d.title}
                    </AppText>
                  </View>
                </Pressable>
              ))}
              {!r.designs.length && r.image ? (
                <Pressable
                  style={styles.design}
                  onPress={() => open(r.room, r.style)}
                  accessibilityRole="link"
                  accessibilityLabel={`${aesthetic.short} ${r.room}. See ${r.room.toLowerCase()} designs`}
                >
                  <RemoteImage src={r.image} width={210} height={132} style={{ width: '100%', height: 132 }} />
                  <View style={styles.designBody}>
                    <AppText variant="bodyStrong" numberOfLines={2} style={styles.designTitle}>
                      {(r.looks[0] ?? r.blurb).replace(/\.$/, '')}
                    </AppText>
                  </View>
                </Pressable>
              ) : null}
            </ScrollView>
          ) : null}
          {r.explorable ? (
            <Pressable
              onPress={() => open(r.room, r.style)}
              accessibilityRole="link"
              accessibilityLabel={`${r.exploreLabel}, ${r.count} designs`}
              style={styles.link}
            >
              <AppText variant="captionStrong" color={colors.forest} style={styles.flex}>
                {r.exploreLabel} · {r.count} designs
              </AppText>
              <Feather name="arrow-right" size={16} color={colors.forest} />
            </Pressable>
          ) : null}
        </View>
      ))}
    </View>
  );
}

/** The three levels side by side, so "a touch of" and "a complete" are something you can compare, not just words. */
export function IntensityCompare({ aesthetic }: { aesthetic: Aesthetic }) {
  const levels = aesthetic.intensities.filter((i) => i.tagline);
  if (levels.length !== aesthetic.intensities.length) return null;
  return (
    <View style={styles.compare} accessibilityRole="list">
      {levels.map((level, i) => (
        <View key={level.id} style={styles.level} accessible accessibilityLabel={`${level.label}. ${level.tagline}`}>
          <View style={styles.bars}>
            {[0, 1, 2].map((bar) => (
              <View key={bar} style={[styles.bar, { backgroundColor: aesthetic.palette[bar] }, bar > i && styles.barOff]} />
            ))}
          </View>
          <AppText variant="bodyStrong">{level.label}</AppText>
          <AppText variant="caption" color={colors.inkSoft}>
            {level.tagline}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const STEPS = [
  { title: 'Choose your aesthetic', body: (n: string) => `Explore ${n} and save your favourite materials and designs.` },
  { title: 'Select your rooms', body: () => 'Tell Grihvasu which spaces should follow this aesthetic.' },
  { title: 'Share your requirements', body: () => 'Provide dimensions, preferences, photographs and budget.' },
  { title: 'Design and site assessment', body: () => 'Grihvasu reviews your brief and coordinates the necessary professional assessment.' },
  { title: 'Receive an itemised quotation', body: () => 'Review the selected scope, materials, inclusions and costs.' },
  { title: 'Confirm design and scope', body: () => 'Agree the final design, materials and scope with the professional before work starts.' },
  { title: 'Execution and handover', body: () => 'Once approved, work is scheduled, executed and checked with you.' },
];

/** The managed process, in plain steps. It matches how the request actually runs: review, assignment, quotation, your choice. */
export function Process({ aesthetic }: { aesthetic: Aesthetic }) {
  return (
    <View style={styles.process}>
      {STEPS.map((s, i) => (
        <View key={s.title} style={styles.step} accessible accessibilityLabel={`Step ${i + 1}. ${s.title}. ${s.body(aesthetic.short)}`}>
          <View style={styles.rail}>
            <View style={styles.num}>
              <AppText variant="captionStrong" color={colors.white}>
                {i + 1}
              </AppText>
            </View>
            {i < STEPS.length - 1 ? <View style={styles.line} /> : null}
          </View>
          <View style={styles.stepCopy}>
            <AppText variant="bodyStrong">{s.title}</AppText>
            <AppText variant="caption" color={colors.inkSoft}>
              {s.body(aesthetic.short)}
            </AppText>
          </View>
        </View>
      ))}
    </View>
  );
}

/** Other aesthetics, each opening its own page, and a way in for someone who does not know which style they like. */
export function SimilarAesthetics({ aesthetic }: { aesthetic: Aesthetic }) {
  const others = aesthetic.similar.map((id) => aesthetics.find((a) => a.id === id)).filter((a): a is Aesthetic => !!a);
  return (
    <View style={styles.list}>
      <View style={styles.similarGrid}>
        {others.map((a) => (
          <Pressable
            key={a.id}
            style={styles.similar}
            onPress={() => router.push({ pathname: '/aesthetic/[id]', params: { id: a.id } })}
            accessibilityRole="link"
            accessibilityLabel={`${a.title}. ${a.tagline}`}
          >
            <AestheticPicture aesthetic={a} width={170} height={96} />
            <View style={styles.similarBody}>
              <AppText variant="bodyStrong">{a.title}</AppText>
              <AppText variant="caption" color={colors.inkSoft} numberOfLines={2}>
                {a.tagline}
              </AppText>
            </View>
          </Pressable>
        ))}
      </View>
      <Pressable style={styles.find} onPress={() => router.push('/aesthetic/find')} accessibilityRole="link" accessibilityLabel="Not sure which style you like? Find my interior style">
        <Feather name="compass" size={18} color={colors.forest} />
        <View style={styles.flex}>
          <AppText variant="bodyStrong">Not sure which style you like?</AppText>
          <AppText variant="caption" color={colors.inkSoft}>
            Answer four quick questions. No design words needed.
          </AppText>
        </View>
        <Feather name="arrow-right" size={18} color={colors.forest} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: screenGutter },
  list: { gap: 10, paddingHorizontal: screenGutter },
  notices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  notice: { flexGrow: 1, flexBasis: '47%', flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 12, borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.card },
  fit: { gap: 8, padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.card },
  fitRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  fitTag: { flexDirection: 'row', alignItems: 'center', gap: 4, minWidth: 92, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill },
  fitGood: { backgroundColor: colors.forestSoft },
  fitConsider: { backgroundColor: colors.amberSoft },
  room: { gap: 12, paddingVertical: 14, borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  roomHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 14 },
  dots: { flexDirection: 'row', marginTop: 4 },
  dot: { width: 18, height: 18, borderRadius: 9, marginLeft: -5, borderWidth: 2, borderColor: colors.surface },
  designs: { gap: 12, paddingHorizontal: 14 },
  design: { width: 210, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.bg },
  designBody: { minHeight: 56, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 8 },
  designTitle: { lineHeight: 20 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, marginHorizontal: 14, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: colors.forestSoft },
  compare: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: screenGutter },
  level: { flexGrow: 1, flexBasis: '30%', minWidth: 150, gap: 6, padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.card },
  bars: { flexDirection: 'row', gap: 4 },
  bar: { flex: 1, height: 10, borderRadius: 5 },
  barOff: { opacity: 0.18 },
  process: { paddingHorizontal: screenGutter },
  step: { flexDirection: 'row', gap: 14 },
  rail: { alignItems: 'center', width: 28 },
  num: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.forest, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, width: 2, backgroundColor: colors.border, marginVertical: 2 },
  stepCopy: { flex: 1, gap: 2, paddingBottom: 18 },
  similarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  similar: { flexGrow: 1, flexBasis: '47%', minWidth: 150, borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  similarBody: { gap: 2, padding: 12 },
  find: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, padding: 14, borderRadius: radius.lg, backgroundColor: colors.forestSoft },
});
