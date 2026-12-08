import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { FlatList, StyleSheet, View, useWindowDimensions } from 'react-native';
import { AestheticPicture } from '@/components/aesthetic/AestheticPicture';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { HeartButton } from '@/components/ui/HeartButton';
import { Pressable } from '@/components/ui/Pressable';
import { aesthetics } from '@/content/aesthetics';
import { useFavorites } from '@/hooks/useFavorites';
import { colors, radius, screenGutter, shadow } from '@/theme';
import { formatRupees } from '@/utils/format';

const BAND_H = 150;

/**
 * The aesthetics, each opening its own page. The card shows the style's photograph, or its palette when it has none, and
 * labels are curation labels: nothing here claims a match score or that a style is trending.
 */
export function StylesCarousel() {
  const { width } = useWindowDimensions();
  const cardW = Math.min(300, width * 0.72);
  const { isSaved, toggle } = useFavorites();

  return (
    <FlatList
      horizontal
      data={aesthetics}
      keyExtractor={(a) => a.id}
      showsHorizontalScrollIndicator={false}
      snapToInterval={cardW + 12}
      decelerationRate="fast"
      contentContainerStyle={styles.list}
      ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
      ListFooterComponent={
        <Pressable
          style={[styles.card, styles.find, { width: cardW * 0.7 }]}
          onPress={() => router.push('/aesthetic/find')}
          accessibilityRole="link"
          accessibilityLabel="Not sure which style you like? Find my interior style"
        >
          <Feather name="compass" size={24} color={colors.forest} />
          <AppText variant="h3">Not sure which style?</AppText>
          <AppText variant="caption" color={colors.inkSoft}>
            Answer four quick questions. No design words needed.
          </AppText>
        </Pressable>
      }
      renderItem={({ item }) => (
        <View style={[styles.card, { width: cardW }]}>
          <Pressable
            onPress={() => router.push({ pathname: '/aesthetic/[id]', params: { id: item.id } })}
            accessibilityRole="link"
            accessibilityLabel={`${item.title}. ${item.materialsLine}. ${item.rate ? `Indicative ${formatRupees(item.rate)} per square foot` : 'Rate on request'}`}
          >
            <View>
              <AestheticPicture aesthetic={item} width={cardW} height={BAND_H} />
              <Badge label={item.badge} tone="glass" style={styles.badge} />
            </View>
            <View style={styles.body}>
              <AppText variant="h3">{item.title}</AppText>
              <AppText variant="caption" color={colors.inkSoft} numberOfLines={1}>
                {item.materialsLine}
              </AppText>
              <View style={styles.priceRow}>
                <View>
                  <AppText variant="bodyStrong">{item.rate ? `Est. ${formatRupees(item.rate)} / sq.ft` : 'Rate on request'}</AppText>
                  <AppText variant="caption" color={colors.inkMuted}>
                    {item.rate ? '(Turnkey fit-out, indicative)' : 'Itemised quotation after review'}
                  </AppText>
                </View>
                <Feather name="arrow-up-right" size={18} color={colors.forest} />
              </View>
            </View>
          </Pressable>
          <HeartButton style={styles.heart} saved={isSaved(`aesthetic-${item.id}`)} onToggle={() => toggle(`aesthetic-${item.id}`)} />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: screenGutter },
  card: { borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  find: { marginLeft: 12, padding: 16, gap: 8, justifyContent: 'center', backgroundColor: colors.forestSoft },
  badge: { position: 'absolute', left: 10, bottom: 10 },
  heart: { position: 'absolute', top: 10, right: 10 },
  body: { padding: 14, gap: 3 },
  priceRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 8 },
});
