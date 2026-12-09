import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { steps } from '@/content/services';
import { strings } from '@/content/strings';
import { colors, radius, screenGutter } from '@/theme';

const t = strings.guest.profile;
const labels = [t.explore, t.request, t.matched];

/** The three steps from the Services page as one tappable card that opens Services. Three columns joined by a line; no claims beyond those steps. */
export function HowItWorksRow({ onOpen }: { onOpen?: () => void }) {
  return (
    <Pressable
      style={styles.card}
      onPress={() => {
        onOpen?.();
        router.push('/services');
      }}
      accessibilityRole="button"
      accessibilityLabel={`${t.howTitle}. ${labels.join(', ')}. ${t.howHint}`}
    >
      <View style={styles.head}>
        <AppText variant="h3" accessibilityRole="header">
          {t.howTitle}
        </AppText>
        <Feather name="chevron-right" size={18} color={colors.inkMuted} />
      </View>
      <View style={styles.steps}>
        <View style={styles.line} />
        {steps.map((step, i) => (
          <View key={step.n} style={styles.step}>
            <View style={styles.icon}>
              <Feather name={step.icon} size={18} color={colors.white} />
            </View>
            <AppText variant="captionStrong" color={colors.forestDeep} style={styles.center}>
              {labels[i]}
            </AppText>
            <AppText variant="caption" color={colors.inkSoft} style={styles.center}>
              {t.stepBodies[i]}
            </AppText>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: screenGutter, padding: 16, gap: 16, borderRadius: radius.xl, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  steps: { flexDirection: 'row', gap: 8 },
  /** Runs behind the icons, from the middle of the first to the middle of the last. */
  line: { position: 'absolute', top: 20, left: '17%', right: '17%', height: 1, backgroundColor: colors.border },
  step: { flex: 1, alignItems: 'center', gap: 4 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.forest, borderWidth: 3, borderColor: colors.surface },
  center: { textAlign: 'center' },
});
