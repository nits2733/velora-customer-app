import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { strings } from '@/content/strings';
import { colors, radius, screenGutter } from '@/theme';
import { tonePalette } from '@/theme/tones';

interface Props {
  active: number | null;
  completed: number | null;
  /** Requests with a quotation waiting for an answer. The banner shows only when this is above zero. */
  toReview: number;
  onOpenRequests: () => void;
}

/** Real counts from the server (a dash while loading) and, when there is one, a banner for quotations waiting to be reviewed. */
export function ActivityTiles({ active, completed, toReview, onOpenRequests }: Props) {
  const t = strings.profile;
  const tiles = [
    { label: t.stats.active, value: active },
    { label: t.stats.completed, value: completed },
  ];
  return (
    <View style={styles.wrap}>
      {toReview > 0 ? (
        <Pressable style={styles.banner} onPress={onOpenRequests} accessibilityRole="button" accessibilityLabel={t.toReview(toReview)}>
          <View style={styles.bell}>
            <Feather name="file-text" size={16} color={tonePalette.amber.fg} />
          </View>
          <AppText variant="bodyStrong" color={tonePalette.amber.fg} style={styles.bannerText}>
            {t.toReview(toReview)}
          </AppText>
          <Feather name="arrow-right" size={16} color={tonePalette.amber.fg} />
        </Pressable>
      ) : null}
      <View style={styles.row}>
        {tiles.map((x) => (
          <Pressable
            key={x.label}
            style={styles.tile}
            onPress={onOpenRequests}
            accessibilityRole="button"
            accessibilityLabel={`${x.label}: ${x.value ?? 'loading'}. Opens My requests`}
          >
            <AppText variant="display">{x.value ?? '–'}</AppText>
            <AppText variant="caption" color={colors.inkSoft}>
              {x.label}
            </AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: screenGutter, gap: 12 },
  banner: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderRadius: radius.lg, backgroundColor: tonePalette.amber.bg },
  bell: { width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.6)', alignItems: 'center', justifyContent: 'center' },
  bannerText: { flex: 1 },
  row: { flexDirection: 'row', gap: 12 },
  tile: { flex: 1, padding: 16, gap: 2, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
});
