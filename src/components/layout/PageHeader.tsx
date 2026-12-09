import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { useTopPad } from '@/hooks/useTopPad';
import { colors, screenGutter } from '@/theme';

/** A page title instead of the location bar, for tabs where location and filters do not belong. */
export function PageHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  const topPad = useTopPad();
  return (
    <View style={[styles.wrap, { paddingTop: topPad }]}>
      <View style={styles.row}>
        <AppText variant="h1" accessibilityRole="header" style={styles.title}>
          {title}
        </AppText>
        {right}
      </View>
      {subtitle ? (
        <AppText variant="body" color={colors.inkSoft}>
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: screenGutter, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { flexShrink: 1 },
});
