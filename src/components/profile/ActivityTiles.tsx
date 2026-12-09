import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import type { IconName } from '@/content/services';
import { strings } from '@/content/strings';
import { colors, radius, screenGutter } from '@/theme';
import { tonePalette } from '@/theme/tones';

interface Props {
  active: number | null;
  completed: number | null;
  saved: number;
  /** Requests with a quotation waiting for an answer. The banner shows only when this is above zero. */
  toReview: number;
  /** Opens My requests on the Active or the Past (completed and cancelled) tab. */
  onOpenRequests: (tab: 'active' | 'past') => void;
  onOpenSaved: () => void;
}

/** Real counts (a dash while loading) as three tiles, and when there is one, a banner for quotations waiting to be reviewed. */
export function ActivityTiles({ active, completed, saved, toReview, onOpenRequests, onOpenSaved }: Props) {
  const t = strings.profile;
  const tiles: { key: string; label: string; value: number | null; icon: IconName; onPress: () => void; hint: string }[] = [
    { key: 'active', label: t.stats.active, value: active, icon: 'clock', onPress: () => onOpenRequests('active'), hint: 'Opens My requests' },
    { key: 'completed', label: t.stats.completed, value: completed, icon: 'check-circle', onPress: () => onOpenRequests('past'), hint: 'Opens past requests' },
    { key: 'saved', label: t.stats.saved, value: saved, icon: 'heart', onPress: onOpenSaved, hint: 'Opens Saved' },
  ];
  return (
    <View style={styles.wrap}>
      {toReview > 0 ? (
        <Pressable style={styles.banner} onPress={() => onOpenRequests('active')} accessibilityRole="button" accessibilityLabel={t.toReview(toReview)}>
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
          <Pressable key={x.key} style={styles.tile} onPress={x.onPress} accessibilityRole="button" accessibilityLabel={`${x.label}: ${x.value ?? 'loading'}. ${x.hint}`}>
            <View style={styles.icon}>
              <Feather name={x.icon} size={14} color={colors.forest} />
            </View>
            <AppText variant="display">{x.value ?? '–'}</AppText>
            <AppText variant="caption" color={colors.inkSoft} numberOfLines={2}>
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
  row: { flexDirection: 'row', gap: 10 },
  tile: { flex: 1, paddingVertical: 12, paddingHorizontal: 14, gap: 1, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  icon: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.forestSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
});
