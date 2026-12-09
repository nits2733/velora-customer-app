import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Pressable } from '@/components/ui/Pressable';
import type { Aesthetic } from '@/content/aesthetics';
import { colors, radius, screenGutter, shadow } from '@/theme';
import { AREA_DEFAULT, AREA_MAX, AREA_MIN, AREA_STEP, clampArea, estimateFor, type ProjectScope } from '@/utils/aestheticBrief';
import { formatRupees } from '@/utils/format';
import { ScopePicker } from './ScopePicker';

const PRESETS = [500, 1000, 1500, 2000, 3000];

interface Props {
  aesthetic: Aesthetic;
  scope: ProjectScope;
  onScope: (scope: ProjectScope) => void;
  /** Starts a complete-home request with the chosen area. */
  onEstimate: (area: number) => void;
  /** Goes on to choose rooms and details. */
  onPlan: () => void;
}

const PARTIAL: Record<Exclude<ProjectScope, 'whole-home'>, string> = {
  rooms: 'a few rooms',
  work: 'one piece of work',
};

/**
 * What the indicative rate covers, line by line, what it does not, and an illustration only where it applies. The rate is for
 * a complete-home turnkey fit-out, so choosing selected rooms or specific work shows no figure: it is priced on its own
 * scope after review. It says plainly that it is not a quotation and that Grihvasu confirms the scope and measurement basis.
 */
export function PriceEstimator({ aesthetic, scope, onScope, onEstimate, onPlan }: Props) {
  const [area, setArea] = useState(AREA_DEFAULT);
  const rate = aesthetic.rate;
  const figure = estimateFor(rate, scope, area);

  return (
    <View style={styles.wrap}>
      <View style={styles.card}>
        <AppText variant="h3">{aesthetic.title} · Turnkey fit-out</AppText>
        {rate ? (
          <>
            <AppText variant="h1">{formatRupees(rate)} / sq.ft.</AppText>
            <AppText variant="caption" color={colors.inkSoft}>
              Illustrative rate. Final scope, measurement basis (carpet, built-up or work area) and specifications must be confirmed by Grihvasu.
            </AppText>
          </>
        ) : (
          <AppText variant="body" color={colors.inkSoft}>
            Grihvasu has not set an indicative rate for this style yet. After your request is reviewed and a professional is assigned, you receive an itemised quotation for the scope you choose.
          </AppText>
        )}
      </View>

      <View style={styles.card}>
        <AppText variant="h3" accessibilityRole="header">
          Understand your package
        </AppText>
        <View accessibilityRole="list">
          {aesthetic.scope.map((line, i) => (
            <View key={line.component} style={[styles.scopeRow, i > 0 && styles.scopeBorder]} accessible accessibilityLabel={`${line.component}. ${line.scope}`}>
              <AppText variant="captionStrong" style={styles.component}>
                {line.component}
              </AppText>
              <AppText variant="caption" color={colors.inkSoft} style={styles.flex}>
                {line.scope}
              </AppText>
            </View>
          ))}
        </View>
        <AppText variant="captionStrong">Not automatically included</AppText>
        {aesthetic.notIncluded.map((line) => (
          <View key={line} style={styles.row}>
            <Feather name="minus-circle" size={16} color={colors.clay} style={styles.tick} />
            <AppText variant="caption" color={colors.inkSoft} style={styles.flex}>
              {line}
            </AppText>
          </View>
        ))}
        <AppText variant="caption" color={colors.inkMuted}>
          This shows how the package is structured. Your itemised quotation lists exactly what is included for your home.
        </AppText>
      </View>

      {aesthetic.costWhy ? (
        <View style={styles.card}>
          <AppText variant="h3" accessibilityRole="header">
            Why does this style cost more?
          </AppText>
          <AppText variant="body" color={colors.inkSoft}>
            {aesthetic.costWhy}
          </AppText>
          <View accessibilityRole="list">
            {(aesthetic.costDrivers ?? []).map((d, i) => (
              <View key={d.decision} style={[styles.scopeRow, i > 0 && styles.scopeBorder]} accessible accessibilityLabel={`${d.decision}. ${d.implication}`}>
                <AppText variant="captionStrong" style={styles.driver}>
                  {d.decision}
                </AppText>
                <AppText variant="caption" color={colors.inkSoft} style={styles.flex}>
                  {d.implication}
                </AppText>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <View style={styles.card}>
        <AppText variant="h3" accessibilityRole="header">
          What are you planning?
        </AppText>
        <ScopePicker value={scope} onChange={onScope} />

        {scope === 'whole-home' && rate ? (
          <>
            <AppText variant="caption" color={colors.inkSoft}>
              Approximate home area
            </AppText>
            <View style={styles.stepper}>
              <Pressable style={styles.stepBtn} onPress={() => setArea(clampArea(area - AREA_STEP))} accessibilityRole="button" accessibilityLabel="Decrease area">
                <Feather name="minus" size={18} color={colors.ink} />
              </Pressable>
              <AppText variant="h2" accessibilityLabel={`${area} square feet`} accessibilityLiveRegion="polite">
                {area.toLocaleString('en-IN')} sq.ft.
              </AppText>
              <Pressable style={styles.stepBtn} onPress={() => setArea(clampArea(area + AREA_STEP))} accessibilityRole="button" accessibilityLabel="Increase area">
                <Feather name="plus" size={18} color={colors.ink} />
              </Pressable>
            </View>
            <View style={styles.chips}>
              {PRESETS.map((p) => (
                <Chip key={p} label={`${p.toLocaleString('en-IN')}`} selected={area === p} onPress={() => setArea(p)} />
              ))}
            </View>
            <AppText variant="caption" color={colors.inkMuted}>
              From {AREA_MIN.toLocaleString('en-IN')} to {AREA_MAX.toLocaleString('en-IN')} sq.ft.
            </AppText>
            <View style={styles.result} accessibilityLiveRegion="polite">
              <AppText variant="eyebrow" color={colors.clay}>
                Illustrative estimate at {formatRupees(rate)}/sq.ft.
              </AppText>
              <AppText variant="display">{figure}</AppText>
              <AppText variant="caption" color={colors.inkSoft}>
                Calculated from the area and the rate shown, for a complete-home fit-out. It is not a quotation or a confirmed project price.
              </AppText>
            </View>
            <Button label="Get my personalised estimate" onPress={() => onEstimate(area)} />
          </>
        ) : scope === 'whole-home' ? (
          <AppText variant="caption" color={colors.inkSoft}>
            Grihvasu has not set a rate for this style, so there is no figure to show. Your itemised quotation covers the whole home after review.
          </AppText>
        ) : (
          <>
            <View style={styles.result}>
              <AppText variant="bodyStrong">No estimate for {PARTIAL[scope]}</AppText>
              <AppText variant="caption" color={colors.inkSoft}>
                {rate ? `The ${formatRupees(rate)}/sq.ft. rate is for a complete-home fit-out. ` : ''}
                {scope === 'rooms' ? 'A few rooms are priced on their own scope and specification, ' : 'One piece of work is priced for that work alone, '}
                so we do not multiply a whole-home rate by their area. You receive an itemised quotation after review.
              </AppText>
            </View>
            <Button label={scope === 'rooms' ? 'Choose my rooms' : 'Describe my project'} variant="quiet" onPress={onPlan} />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12, paddingHorizontal: screenGutter },
  flex: { flex: 1 },
  card: { gap: 10, padding: 16, borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.card },
  scopeRow: { flexDirection: 'row', gap: 12, paddingVertical: 10, alignItems: 'flex-start' },
  scopeBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  component: { width: 84 },
  driver: { width: 128 },
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  tick: { marginTop: 2 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepBtn: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  result: { gap: 4, padding: 14, borderRadius: radius.lg, backgroundColor: colors.forestSoft },
});
