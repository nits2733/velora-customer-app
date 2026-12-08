import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { PaletteBands } from '@/components/serviceDetail/Swatches';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { HeartButton } from '@/components/ui/HeartButton';
import { RemoteImage } from '@/components/ui/RemoteImage';
import type { RoomConfig, RoomDesign } from '@/content/rooms/types';
import { useFavorites } from '@/hooks/useFavorites';
import { colors, radius, shadow } from '@/theme';

const IMG_H = 190;

/** The picture for a design: its photo, or its colour palette when there is no photo. */
export function DesignPicture({ design, width, height = IMG_H }: { design: RoomDesign; width: number; height?: number }) {
  return design.image ? (
    <RemoteImage src={design.image} width={width} height={height} style={{ width: '100%', height }} />
  ) : (
    <PaletteBands colours={design.swatches} height={height} />
  );
}

/** One design: picture, what it is, the materials and features it uses, and the two things you can do with it. */
export function DesignCard({ design, config, width }: { design: RoomDesign; config: RoomConfig; width: number }) {
  const { isSaved, toggle } = useFavorites();
  const typeLabel = config.types.find((t) => t.id === design.type)?.label ?? '';
  const open = () => router.push({ pathname: '/room/design/[id]', params: { id: design.id } });

  return (
    <View style={[styles.card, { width }]}>
      <DesignPicture design={design} width={width} />
      <HeartButton saved={isSaved(design.id)} onToggle={() => toggle(design.id)} style={styles.heart} />
      <View style={styles.body}>
        <AppText variant="h3" numberOfLines={2}>
          {design.title}
        </AppText>
        <AppText variant="captionStrong" color={colors.clay}>
          {typeLabel} · {design.style}
        </AppText>
        <AppText variant="caption" color={colors.inkSoft} numberOfLines={2}>
          {design.materials.join(' · ')}
        </AppText>
        <AppText variant="caption" color={colors.inkMuted} numberOfLines={2}>
          {design.features.join(' · ')}
        </AppText>
        <View style={styles.actions}>
          <View style={styles.flex}>
            <Button label="View details" variant="quiet" onPress={open} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  heart: { position: 'absolute', top: 10, right: 10 },
  body: { padding: 14, gap: 4 },
  actions: { flexDirection: 'row', marginTop: 8 },
});
