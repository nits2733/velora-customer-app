import { Feather } from '@expo/vector-icons';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { copy } from '@/content/marketing';
import { difference, journeySteps, quotationNote, trustPoints } from '@/content/services';
import { colors, radius, screenGutter } from '@/theme';

/** Trust and process in one block: what Grihvasu does for you, then the four steps. */
export function Difference() {
  const wide = useWindowDimensions().width >= 720;
  return (
    <View style={styles.wrap}>
      <View style={styles.dark}>
        <AppText variant="eyebrow" color={colors.mint}>
          {difference.eyebrow}
        </AppText>
        <AppText variant="h1" color={colors.white} accessibilityRole="header">
          {difference.title}
        </AppText>
        <AppText variant="body" color={colors.white} style={styles.soft}>
          {difference.body}
        </AppText>
        <View style={styles.points}>
          {trustPoints.map((t) => (
            <View key={t.label} style={[styles.point, t.key && styles.key]} accessible accessibilityLabel={`${t.label}. ${t.body}`}>
              <View style={styles.icon}>
                <Feather name={t.icon} size={16} color={colors.white} accessibilityElementsHidden />
              </View>
              <View style={styles.pointText}>
                <AppText variant={t.key ? 'h3' : 'bodyStrong'} color={colors.white}>
                  {t.label}
                </AppText>
                <AppText variant="caption" color={colors.white} style={styles.soft}>
                  {t.body}
                </AppText>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.steps}>
        <AppText variant="h2" accessibilityRole="header">
          {copy.howTitle}
        </AppText>
        <View style={wide ? styles.cards : undefined}>
        {journeySteps.map((st, i) => (
          <View key={st.n} style={[styles.step, wide && styles.stepCard]} accessible accessibilityLabel={`Step ${st.n}. ${st.title}. ${st.body}`}>
            <View style={styles.rail}>
              <View style={styles.num}>
                <AppText variant="captionStrong" color={colors.white}>
                  {st.n}
                </AppText>
              </View>
              {!wide && i < journeySteps.length - 1 ? <View style={styles.line} /> : null}
            </View>
            <View style={styles.stepText}>
              <AppText variant="bodyStrong">{st.title}</AppText>
              <AppText variant="caption" color={colors.inkSoft}>
                {st.body}
              </AppText>
            </View>
          </View>
        ))}
        </View>
        <View style={styles.note}>
          <Feather name="info" size={14} color={colors.forest} accessibilityElementsHidden />
          <AppText variant="caption" color={colors.forestDeep} style={styles.noteText}>
            {quotationNote}
          </AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 28, marginHorizontal: screenGutter, alignSelf: 'center', width: '100%', maxWidth: 1100 },
  dark: { padding: 20, gap: 8, borderRadius: radius.xl, backgroundColor: colors.forestDeep },
  soft: { opacity: 0.88 },
  points: { gap: 16, marginTop: 10 },
  point: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  key: { padding: 14, marginHorizontal: -4, borderRadius: radius.lg, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)' },
  cards: { flexDirection: 'row', gap: 12 },
  stepCard: { flex: 1, flexDirection: 'column', gap: 10, padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  icon: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  pointText: { flex: 1, gap: 2 },
  steps: { gap: 4 },
  step: { flexDirection: 'row', gap: 14, paddingBottom: 14 },
  rail: { alignItems: 'center', width: 28 },
  num: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.forest, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, width: 1, marginVertical: 4, backgroundColor: colors.border },
  stepText: { flex: 1, gap: 2, paddingBottom: 4 },
  note: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', padding: 12, borderRadius: radius.md, backgroundColor: colors.forestSoft },
  noteText: { flex: 1 },
});
