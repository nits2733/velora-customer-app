import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { colors, radius, screenGutter } from '@/theme';

/** Only what Grihvasu's operating model says. No guarantees, timelines or prices. */
export const whyGrihvasu: { icon: keyof typeof Feather.glyphMap; title: string; body: string }[] = [
  { icon: 'user-check', title: 'Professionals assigned by Grihvasu', body: 'We arrange a suitable professional for your requirements, so you do not have to search for one.' },
  { icon: 'clipboard', title: 'Service coordination', body: 'Grihvasu coordinates your service from request to completion.' },
  { icon: 'check-circle', title: 'Supervisor quality checks', body: 'A Grihvasu supervisor checks the quality of the work.' },
];

export function WhyGrihvasu() {
  return (
    <View style={styles.list}>
      {whyGrihvasu.map((w) => (
        <View key={w.title} style={styles.item}>
          <View style={styles.icon}>
            <Feather name={w.icon} size={18} color={colors.forest} />
          </View>
          <View style={styles.copy}>
            <AppText variant="bodyStrong">{w.title}</AppText>
            <AppText variant="caption" color={colors.inkSoft}>
              {w.body}
            </AppText>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { marginHorizontal: screenGutter, gap: 10 },
  item: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface, alignItems: 'center' },
  icon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.forestSoft, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: 2 },
});
