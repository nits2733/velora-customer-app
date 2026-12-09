import { Feather } from '@expo/vector-icons';
import { memo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import type { ServiceItem } from '@/hooks/useServices';
import { colors, radius, screenGutter } from '@/theme';

const GAP = 12;
const MAX_W = 1100;

/** Columns for the service grid: two on phones, three once there is room. */
export function useTileWidth() {
  const { width } = useWindowDimensions();
  const cols = width >= 720 ? 3 : 2;
  const inner = Math.min(width, MAX_W) - screenGutter * 2;
  return { cols, w: Math.floor((inner - GAP * (cols - 1)) / cols), inner };
}

/** Image-led service card: 4:3 photo, name, one short line and the jobs it covers. Details live on the service page. */
export const ServiceTile = memo(function ServiceTile({ item, width, onOpen }: { item: ServiceItem; width: number; onOpen: (item: ServiceItem) => void }) {
  const h = Math.round((width * 3) / 4);
  return (
    <Pressable
      style={[styles.card, { width }]}
      haptic
      onPress={() => onOpen(item)}
      accessibilityRole="button"
      accessibilityLabel={`${item.name}. ${item.scope}${item.jobs.length ? `. ${item.jobs.slice(0, 3).join(', ')}` : ''}`}
    >
      <RemoteImage src={item.image} width={width} height={h} style={{ width, height: h }} />
      <View style={styles.body}>
        <AppText variant="h3" numberOfLines={1}>
          {item.name}
        </AppText>
        {item.scope ? (
          <AppText variant="caption" color={colors.inkSoft} numberOfLines={2}>
            {item.scope}
          </AppText>
        ) : null}
        {item.jobs.length ? (
          <AppText variant="caption" color={colors.inkMuted} numberOfLines={1}>
            {item.jobs.slice(0, 3).join(' · ')}
          </AppText>
        ) : null}
        <View style={styles.go}>
          <AppText variant="captionStrong" color={colors.forest}>
            Explore
          </AppText>
          <Feather name="arrow-right" size={13} color={colors.forest} />
        </View>
      </View>
    </Pressable>
  );
});

/** Wrapping grid of tiles. */
export function ServiceGrid({ items, onOpen }: { items: ServiceItem[]; onOpen: (item: ServiceItem) => void }) {
  const { w } = useTileWidth();
  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <ServiceTile key={item.id} item={item} width={w} onOpen={onOpen} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, marginHorizontal: screenGutter, alignSelf: 'center', maxWidth: MAX_W },
  card: { borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  body: { padding: 12, gap: 3 },
  go: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4, minHeight: 28 },
});
