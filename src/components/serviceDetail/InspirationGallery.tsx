import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { galleryItems, type DesignItem, type RoomName } from '@/content/explore';
import type { InspirationFilter } from '@/content/serviceDetails/types';
import { colors, radius, screenGutter, shadow } from '@/theme';

const CARD_W = 220;
const IMG_H = 260;
const MAX_ITEMS = 12;

/**
 * Designs from Grihvasu's library that suit this service. When the customer has picked rooms, only those rooms'
 * designs show, so nobody scrolls past bathrooms while planning a kitchen.
 */
export function designsFor(filter: InspirationFilter, onlyRooms?: string[]): DesignItem[] {
  if (!filter.rooms.length) return [];
  const rooms: RoomName[] = onlyRooms?.length ? filter.rooms.filter((r) => onlyRooms.includes(r)) : filter.rooms;
  return galleryItems
    .filter((g) => rooms.includes(g.room))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, MAX_ITEMS);
}

/** "Japandi · Rift Oak · Linen": the design's style and material tags, as a single line. */
const styleLine = (d: DesignItem) => d.tags.slice(0, 3).join(' · ');

interface Props {
  designs: DesignItem[];
  selected: string[];
  onToggle: (id: string) => void;
}

/** Tap a design to read more; tap "Use as inspiration" to add it to the renovation brief. Added designs go with the request. */
export function InspirationGallery({ designs, selected, onToggle }: Props) {
  if (!designs.length) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {designs.map((d) => {
        const on = selected.includes(d.id);
        return (
          <View key={d.id} style={[styles.card, on && styles.cardOn]}>
            <Pressable
              onPress={() => router.push({ pathname: '/item/[id]', params: { id: d.id } })}
              accessibilityRole="link"
              accessibilityLabel={`${d.title}, ${d.room}, ${styleLine(d)}. Open details`}
            >
              <View>
                <RemoteImage src={d.image} width={CARD_W} height={IMG_H} style={styles.image} />
                {d.label ? (
                  <View style={styles.tag}>
                    <AppText variant="captionStrong" color={colors.forestDeep}>
                      {d.label}
                    </AppText>
                  </View>
                ) : null}
                {on ? (
                  <View style={styles.selectedBadge}>
                    <Feather name="check-circle" size={14} color={colors.white} />
                    <AppText variant="captionStrong" color={colors.white}>
                      Selected
                    </AppText>
                  </View>
                ) : null}
              </View>
              <View style={styles.copy}>
                <AppText variant="bodyStrong" numberOfLines={2}>
                  {d.title}
                </AppText>
                <AppText variant="caption" color={colors.clay} numberOfLines={1}>
                  {d.room}
                </AppText>
                <AppText variant="caption" color={colors.inkSoft} numberOfLines={2}>
                  {styleLine(d)}
                </AppText>
              </View>
            </Pressable>
            <Pressable
              onPress={() => onToggle(d.id)}
              haptic
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              accessibilityLabel={on ? `Remove ${d.title} from your renovation brief` : `Use ${d.title} as inspiration`}
              style={[styles.use, on && styles.useOn]}
            >
              <Feather name={on ? 'check' : 'plus'} size={14} color={on ? colors.white : colors.forest} />
              <AppText variant="captionStrong" color={on ? colors.white : colors.forest} numberOfLines={1}>
                {on ? 'Added to your renovation brief' : 'Use as inspiration'}
              </AppText>
            </Pressable>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 12, paddingHorizontal: screenGutter },
  card: { width: CARD_W, borderRadius: radius.lg, borderWidth: 2, borderColor: 'transparent', backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  cardOn: { borderColor: colors.forest },
  image: { width: CARD_W, height: IMG_H },
  tag: { position: 'absolute', left: 10, top: 10, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.92)' },
  selectedBadge: { position: 'absolute', right: 10, top: 10, flexDirection: 'row', gap: 4, alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: colors.forest },
  copy: { padding: 12, gap: 2 },
  use: { margin: 12, marginTop: 0, minHeight: 44, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.forest, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  useOn: { backgroundColor: colors.forest },
});
