import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Nudge, Shimmer } from '@/components/motion/HeaderMotion';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { offer } from '@/content/home';
import { colors, radius, screenGutter } from '@/theme';

/** A plain pointer to the Services tab. It makes no offer, price or deadline claim. */
export function OfferBanner() {
  const { width } = useWindowDimensions();
  return (
    <Pressable onPress={() => router.push('/services')} accessibilityRole="button" accessibilityLabel={offer.title} style={styles.outer}>
      <LinearGradient colors={[colors.forestDeep, '#1D4A37']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
        <View style={styles.iconWrap}>
          <Feather name="user-check" size={16} color={colors.clay} />
        </View>
        <View style={styles.copy}>
          <AppText variant="eyebrow" color={colors.mint} style={styles.eyebrow}>
            {offer.eyebrow}
          </AppText>
          <AppText variant="bodyStrong" color={colors.white}>
            {offer.title}
          </AppText>
        </View>
        <Nudge>
          <Feather name="arrow-right" size={18} color={colors.white} />
        </Nudge>
        <Shimmer width={width - screenGutter * 2} />
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: { marginHorizontal: screenGutter },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radius.lg, overflow: 'hidden' },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.peach,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { flex: 1, gap: 2 },
  eyebrow: { fontSize: 10 },
});
