import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { strings } from '@/content/strings';
import { colors, radius, screenGutter } from '@/theme';
import { tonePalette } from '@/theme/tones';
import type { RequestPresentation } from '@/utils/requestState';
import { ProgressSteps } from './ProgressSteps';

interface Props {
  title: string;
  state: RequestPresentation;
  urgent: boolean;
}

/**
 * Top of a request: what it is, where it stands in plain words, and what that means. The sentence comes
 * from the status alone (no dates, no promises), and the stepper is the same one the list card uses.
 */
export function StatusHero({ title, state, urgent }: Props) {
  const { fg, bg } = tonePalette[state.tone];
  const chip = state.chip;
  return (
    <View style={styles.card}>
      <AppText variant="h1" accessibilityRole="header">
        {title}
      </AppText>
      <View style={[styles.status, { backgroundColor: bg }]} accessible accessibilityLabel={`Status: ${strings.requests.state[state.key]}. ${strings.detail.hero[state.key]}`}>
        <View style={styles.statusHead}>
          <Feather name={state.icon} size={18} color={fg} />
          <AppText variant="h3" color={fg} style={styles.statusTitle}>
            {strings.requests.state[state.key]}
          </AppText>
          {urgent ? <Badge label="URGENT" tone="clay" /> : null}
        </View>
        <AppText variant="body" color={colors.ink}>
          {strings.detail.hero[state.key]}
        </AppText>
        {chip ? (
          <AppText variant="captionStrong" color={tonePalette[chip.tone].fg}>
            {strings.requests.chip[chip.key]}
          </AppText>
        ) : null}
      </View>
      {state.progress !== null ? <ProgressSteps done={state.progress} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: screenGutter, gap: 14 },
  status: { padding: 14, gap: 8, borderRadius: radius.lg },
  statusHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusTitle: { flex: 1 },
});
