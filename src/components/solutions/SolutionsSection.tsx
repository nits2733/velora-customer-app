import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { featuredSolution } from '@/content/solutions';
import { colors, radius, screenGutter, shadow } from '@/theme';

const GUIDE_H = 210;
const GAP = 12;

const open = (id: string) => router.push({ pathname: '/solution/[id]', params: { id } });

/**
 * Ideas for Every Home: one featured solution over its photo. A customer starts from a need, and the card opens its own
 * solution page. Which solution is featured is set in `content/solutions`. It shows no statistics or design counts.
 */
export function SolutionsSection() {
  const { width: screenW } = useWindowDimensions();
  const fullW = screenW - screenGutter * 2;
  const featured = featuredSolution();

  return (
    <View style={styles.wrap}>
      <Pressable style={styles.guide} onPress={() => open(featured.id)} accessibilityRole="link" accessibilityLabel={`${featured.title}. ${featured.description}`}>
        <View style={{ height: GUIDE_H, backgroundColor: featured.tint }}>
          {featured.image ? (
            <>
              <RemoteImage src={featured.image} width={fullW} height={GUIDE_H} style={StyleSheet.absoluteFill} />
              <LinearGradient colors={['transparent', 'rgba(8,20,14,0.85)']} style={styles.guideFade} />
            </>
          ) : null}
          <Badge label={featured.category.toUpperCase()} tone="clay" style={styles.guideTag} />
          <View style={styles.guideCopy}>
            <AppText variant="h1" color={featured.image ? colors.white : colors.ink}>
              {featured.title}
            </AppText>
            <AppText variant="body" color={featured.image ? 'rgba(255,255,255,0.9)' : colors.inkSoft} numberOfLines={3}>
              {featured.description}
            </AppText>
          </View>
        </View>
        <View style={styles.guideFooter}>
          <AppText variant="caption" color={colors.inkSoft} style={styles.flex}>
            {featured.tagline}
          </AppText>
          <View style={styles.inline}>
            <AppText variant="captionStrong">Explore this solution</AppText>
            <Feather name="arrow-right" size={14} color={colors.ink} />
          </View>
        </View>
      </Pressable>

    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: screenGutter, gap: GAP },
  flex: { flex: 1 },
  guide: { borderRadius: radius.xl, backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  guideFade: { ...StyleSheet.absoluteFill, top: '30%' },
  guideTag: { position: 'absolute', top: 14, left: 14 },
  guideCopy: { position: 'absolute', left: 16, right: 16, bottom: 14, gap: 4 },
  guideFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: 14 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
