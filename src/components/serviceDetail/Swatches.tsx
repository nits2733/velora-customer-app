import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';

/** A row of overlapping colour dots, for a paint palette. Decorative: the option's label carries the meaning. */
export function Swatches({ colours, size = 22 }: { colours: string[]; size?: number }) {
  return (
    <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {colours.map((c, i) => (
        <View key={`${c}-${i}`} style={[styles.dot, { width: size, height: size, borderRadius: size / 2, backgroundColor: c, marginLeft: i === 0 ? 0 : -size * 0.3 }]} />
      ))}
    </View>
  );
}

/** Vertical bands of a palette, used as the picture on a painting idea that has no photo. */
export function PaletteBands({ colours, height }: { colours: string[]; height: number }) {
  return (
    <View style={[styles.bands, { height }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {colours.map((c, i) => (
        <View key={`${c}-${i}`} style={[styles.band, { backgroundColor: c }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  dot: { borderWidth: 2, borderColor: colors.white },
  bands: { flexDirection: 'row', width: '100%' },
  band: { flex: 1 },
});
