import { Feather } from '@expo/vector-icons';
import { FlatList, StyleSheet, View } from 'react-native';
import { openService } from '@/components/services/ServiceCard';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { Skeleton } from '@/components/ui/Skeleton';
import type { ServiceItem } from '@/hooks/useServices';
import { colors, radius, screenGutter, shadow } from '@/theme';

const CARD_W = 148;
const IMAGE_H = 108;
const GAP = 12;

/** The services Grihvasu offers, as one scrolling row of image cards. Content comes from the live categories API. */
export function ServiceRail({ services, loading }: { services: ServiceItem[]; loading: boolean }) {
  if (loading) {
    return (
      <View style={styles.skeletons}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} width={CARD_W} height={IMAGE_H + 72} />
        ))}
      </View>
    );
  }
  return (
    <FlatList
      horizontal
      data={services}
      keyExtractor={(s) => String(s.id)}
      showsHorizontalScrollIndicator={false}
      snapToInterval={CARD_W + GAP}
      decelerationRate="fast"
      contentContainerStyle={styles.list}
      ItemSeparatorComponent={Gap}
      renderItem={({ item }) => (
        <Pressable style={styles.card} haptic onPress={() => openService(item.id, 'explore')} accessibilityRole="button" accessibilityLabel={`${item.name}. ${item.blurb}`}>
          <RemoteImage src={item.image} width={CARD_W} height={IMAGE_H} style={{ width: CARD_W, height: IMAGE_H }} />
          <View style={styles.body}>
            <View style={styles.row}>
              <Feather name={item.icon} size={14} color={colors.forest} />
              <AppText variant="bodyStrong" numberOfLines={1} style={styles.name}>
                {item.name}
              </AppText>
            </View>
            <AppText variant="caption" color={colors.inkSoft} numberOfLines={2}>
              {item.blurb}
            </AppText>
          </View>
        </Pressable>
      )}
    />
  );
}

const Gap = () => <View style={{ width: GAP }} />;

const styles = StyleSheet.create({
  list: { paddingHorizontal: screenGutter, paddingVertical: 4 },
  skeletons: { flexDirection: 'row', gap: GAP, paddingHorizontal: screenGutter },
  card: { width: CARD_W, borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  body: { padding: 10, gap: 4, minHeight: 72 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { flex: 1 },
});
