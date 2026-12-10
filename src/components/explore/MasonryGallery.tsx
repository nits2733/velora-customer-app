import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { ServiceLine } from '@/components/explore/ServiceLine';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { HeartButton } from '@/components/ui/HeartButton';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { useFavorites } from '@/hooks/useFavorites';
import { colors, radius, screenGutter, shadow } from '@/theme';
import { DEFAULT_RATIO, splitColumns, type GalleryCard as Card } from '@/utils/exploreFeed';

const GAP = 12;
const BODY_H = 96;
const MAX_TAGS = 2;

interface Props {
  items: Card[];
  onOpen: (card: Card) => void;
  /** Grihvasu services an item involves, shown as a line under its title. */
  serviceNames?: (item: Card) => string[];
}

function useColumnWidth() {
  const { width } = useWindowDimensions();
  return Math.floor((Math.min(width, 1100) - screenGutter * 2 - GAP) / 2);
}

/** Two-column grid. Each tile is sized from its photo's known ratio before the photo loads, and goes under the shorter column. */
export function MasonryGallery({ items, onOpen, serviceNames }: Props) {
  const colW = useColumnWidth();
  const columns = splitColumns(items, BODY_H, colW);
  return (
    <View style={styles.row}>
      {columns.map((col, i) => (
        <View key={i} style={[styles.col, { width: colW }]}>
          {col.map((item) => (
            <GalleryCard key={item.key} item={item} width={colW} onOpen={onOpen} services={serviceNames?.(item)} />
          ))}
        </View>
      ))}
    </View>
  );
}

/** Grey tiles in the same grid, while the first page of the live library loads. */
export function GallerySkeleton({ count = 6 }: { count?: number }) {
  const colW = useColumnWidth();
  const ratios = [1.25, 1.0, 1.0, 1.4, 1.3, 0.9];
  const tiles = Array.from({ length: count }, (_, i) => ({ ratio: ratios[i % ratios.length] }));
  const columns = splitColumns(tiles, BODY_H, colW);
  return (
    <View style={styles.row} accessibilityLabel="Loading designs" accessibilityRole="progressbar">
      {columns.map((col, i) => (
        <View key={i} style={[styles.col, { width: colW }]}>
          {col.map((t, j) => (
            <Skeleton key={j} width={colW} height={Math.round(colW * t.ratio) + BODY_H} r={radius.lg} />
          ))}
        </View>
      ))}
    </View>
  );
}

function GalleryCard({ item, width, onOpen, services }: { item: Card; width: number; onOpen: (card: Card) => void; services?: string[] }) {
  const { isSaved, toggle } = useFavorites();
  const imageH = Math.round(width * (item.ratio || DEFAULT_RATIO));
  const saved = isSaved(item.key);
  const tags = item.tags.slice(0, MAX_TAGS);
  const spoken = [item.title, item.subtitle, item.badge, tags.length ? `Styles: ${tags.join(', ')}` : null].filter(Boolean).join('. ');
  return (
    <View style={styles.card}>
      <Pressable onPress={() => onOpen(item)} accessibilityRole="button" accessibilityLabel={spoken}>
        {item.image ? <RemoteImage src={item.image} width={width} height={imageH} style={{ width, height: imageH }} /> : <View style={{ width, height: imageH, backgroundColor: colors.surfaceMuted }} />}
        {item.badge ? <Badge label={item.badge} tone="forest" style={[styles.label, { bottom: BODY_H + 10 }]} /> : null}
        <View style={styles.body}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {item.title}
          </AppText>
          <AppText variant="caption" color={colors.inkSoft} numberOfLines={1}>
            {item.subtitle}
          </AppText>
          {item.source === 'api' && tags.length ? (
            <View style={styles.tags}>
              {tags.map((t) => (
                <View key={t} style={styles.tag}>
                  <AppText variant="caption" color={colors.forestDeep} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                    {t}
                  </AppText>
                </View>
              ))}
            </View>
          ) : (
            <ServiceLine names={services} />
          )}
        </View>
      </Pressable>
      <HeartButton style={styles.heart} saved={saved} onToggle={() => toggle(item.key)} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: GAP, paddingHorizontal: screenGutter, alignItems: 'flex-start' },
  col: { gap: GAP },
  card: { borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  label: { position: 'absolute', left: 10 },
  heart: { position: 'absolute', top: 10, right: 10 },
  body: { height: BODY_H, paddingHorizontal: 12, paddingTop: 10, gap: 3 },
  tags: { flexDirection: 'row', gap: 6, marginTop: 2, overflow: 'hidden' },
  tag: { maxWidth: '50%', paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: colors.forestSoft, borderWidth: 1, borderColor: colors.border },
});
