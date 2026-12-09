import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { strings } from '@/content/strings';
import { colors } from '@/theme';
import { PROGRESS_STEPS } from '@/utils/requestState';

/** Spoken form of the step, e.g. "Step 2 of 4, assigned". The list card folds this into its own label. */
export const progressLabel = (done: number) => strings.requests.progressLabel(done, strings.requests.progressSteps[PROGRESS_STEPS[done - 1]]);

/**
 * The one progress indicator: four named steps taken from the request's status. `done` is how many are
 * complete (1 to 4). Each step is named under its dot so the customer never has to guess what a segment
 * means; the spoken form ("Step 2 of 4, assigned") stays on the whole control for screen readers.
 */
export function ProgressSteps({ done }: { done: number }) {
  const label = progressLabel(done);
  const last = PROGRESS_STEPS.length - 1;
  return (
    <View style={styles.wrap} accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 1, max: 4, now: done }}>
      {PROGRESS_STEPS.map((step, i) => {
        const complete = i < done;
        const current = i === done - 1;
        return (
          <View key={step} style={styles.step}>
            <View style={styles.track}>
              <View style={[styles.half, i > 0 && (complete ? styles.lineDone : styles.lineTodo)]} />
              <View style={[styles.node, complete ? styles.nodeDone : styles.nodeTodo, current && styles.nodeCurrent]}>
                {complete ? <Feather name="check" size={11} color={colors.white} /> : null}
              </View>
              <View style={[styles.half, i < last && (i < done - 1 ? styles.lineDone : styles.lineTodo)]} />
            </View>
            <AppText variant="caption" color={complete ? colors.ink : colors.inkMuted} style={[styles.name, current && styles.nameCurrent]} maxFontSizeMultiplier={1.3}>
              {strings.requests.progressSteps[step]}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row' },
  step: { flex: 1, alignItems: 'center', gap: 6 },
  track: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' },
  half: { flex: 1, height: 2 },
  lineDone: { backgroundColor: colors.forest },
  lineTodo: { backgroundColor: colors.border },
  node: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  nodeDone: { backgroundColor: colors.forest },
  nodeTodo: { backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.border },
  nodeCurrent: { borderWidth: 3, borderColor: colors.mint },
  name: { textAlign: 'center' },
  nameCurrent: { fontWeight: '700' },
});
