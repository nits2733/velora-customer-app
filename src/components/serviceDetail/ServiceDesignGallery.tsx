import { Feather } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Chip } from '@/components/ui/Chip';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import type { IconName, ServiceDesign } from '@/content/serviceDetails/types';
import { colors, radius, screenGutter, shadow } from '@/theme';
import { PaletteBands } from './Swatches';

const CARD_W = 220;
const IMG_H = 200;
const ALL = 'all';

const ICONS: Record<string, IconName> = {
  wardrobes: 'archive',
  'tv-units': 'tv',
  beds: 'moon',
  study: 'book-open',
  storage: 'package',
  partitions: 'columns',
  living: 'home',
  bedroom: 'moon',
  dining: 'home',
  kitchen: 'coffee',
  bathroom: 'droplet',
  decorative: 'star',
  washbasins: 'circle',
  faucets: 'droplet',
  showers: 'cloud-rain',
  toilets: 'square',
  'kitchen-fittings': 'coffee',
  bathrooms: 'home',
};

interface Props {
  designs: ServiceDesign[];
  categories: { id: string; label: string }[];
  /** Item ids the customer chose, so their designs come first. */
  priorityItems: string[];
  selected: string[];
  onToggle: (id: string) => void;
}

/**
 * Design ideas for one service, grouped by category. Choosing an item (a wardrobe) moves its designs to the front.
 * Cards without a photo show a labelled tile, never an unrelated picture.
 */
export function ServiceDesignGallery({ designs, categories, priorityItems, selected, onToggle }: Props) {
  const [category, setCategory] = useState(ALL);

  const ordered = useMemo(() => {
    const rank = (d: ServiceDesign) => (d.itemId && priorityItems.includes(d.itemId) ? 0 : 1);
    return [...designs].sort((a, b) => rank(a) - rank(b));
  }, [designs, priorityItems]);
  const shown = category === ALL ? ordered : ordered.filter((d) => d.category === category);
  const suggested = priorityItems.length > 0;

  if (!designs.length) return null;
  return (
    <View style={styles.wrap}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Chip label="All" selected={category === ALL} onPress={() => setCategory(ALL)} />
        {categories.map((c) => (
          <Chip key={c.id} label={c.label} selected={category === c.id} onPress={() => setCategory(category === c.id ? ALL : c.id)} />
        ))}
      </ScrollView>
      {suggested && category === ALL ? (
        <AppText variant="caption" color={colors.inkSoft} style={styles.hint}>
          Ideas for the items you chose are shown first.
        </AppText>
      ) : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {shown.map((d) => {
          const on = selected.includes(d.id);
          return (
            <View key={d.id} style={[styles.card, on && styles.cardOn]}>
              {d.image ? (
                <RemoteImage src={d.image} width={CARD_W} height={IMG_H} style={styles.image} />
              ) : d.swatches?.length ? (
                <PaletteBands colours={d.swatches} height={IMG_H} />
              ) : (
                <View style={[styles.image, styles.tile]}>
                  <Feather name={ICONS[d.category] ?? 'image'} size={34} color={colors.forest} />
                </View>
              )}
              {on ? (
                <View style={styles.badge}>
                  <Feather name="check-circle" size={14} color={colors.white} />
                  <AppText variant="captionStrong" color={colors.white}>
                    Selected
                  </AppText>
                </View>
              ) : null}
              <View style={styles.copy}>
                <AppText variant="bodyStrong" numberOfLines={2}>
                  {d.title}
                </AppText>
                <AppText variant="caption" color={colors.clay} numberOfLines={2}>
                  {categories.find((c) => c.id === d.category)?.label} · {d.tags.join(' · ')}
                </AppText>
                <AppText variant="caption" color={colors.inkSoft} numberOfLines={3}>
                  {d.description}
                </AppText>
              </View>
              <Pressable
                onPress={() => onToggle(d.id)}
                haptic
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={on ? `Remove ${d.title} from your request` : `Use ${d.title} as inspiration`}
                style={[styles.use, on && styles.useOn]}
              >
                <Feather name={on ? 'check' : 'plus'} size={14} color={on ? colors.white : colors.forest} />
                <AppText variant="captionStrong" color={on ? colors.white : colors.forest} numberOfLines={1}>
                  {on ? 'Added to your request' : 'Use as inspiration'}
                </AppText>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  chips: { paddingHorizontal: screenGutter, columnGap: 8 },
  hint: { paddingHorizontal: screenGutter },
  row: { gap: 12, paddingHorizontal: screenGutter },
  card: { width: CARD_W, borderRadius: radius.lg, borderWidth: 2, borderColor: 'transparent', backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  cardOn: { borderColor: colors.forest },
  image: { width: CARD_W, height: IMG_H },
  tile: { backgroundColor: colors.forestSoft, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', right: 10, top: 10, flexDirection: 'row', gap: 4, alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: colors.forest },
  copy: { padding: 12, gap: 2 },
  use: { margin: 12, marginTop: 0, minHeight: 44, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.forest, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  useOn: { backgroundColor: colors.forest },
});
