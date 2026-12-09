import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { strings } from '@/content/strings';
import { colors, radius, screenGutter, shadow } from '@/theme';
import { tonePalette } from '@/theme/tones';

export type SummaryKey = 'active' | 'past' | 'needsAction';

interface Props {
  active: number | null;
  past: number | null;
  needsAction: number;
  /** Tiles filter the list: Active and Needs action show the active tab, Past shows the past tab. */
  onSelect: (key: SummaryKey) => void;
  selected: 'active' | 'past';
}

/** Three real counts at the top of My Requests. A count that is not known yet shows a dash, never a made-up zero. */
export function SummaryTiles({ active, past, needsAction, onSelect, selected }: Props) {
  const s = strings.requests.summary;
  const tiles: { key: SummaryKey; label: string; count: number | null; on: boolean; alert?: boolean }[] = [
    { key: 'active', label: s.active, count: active, on: selected === 'active' },
    { key: 'past', label: s.past, count: past, on: selected === 'past' },
    { key: 'needsAction', label: s.needsAction, count: needsAction, on: false, alert: needsAction > 0 },
  ];
  return (
    <View style={styles.row}>
      {tiles.map((t) => (
        <Pressable
          key={t.key}
          style={[styles.tile, t.on && styles.tileOn, t.alert && styles.tileAlert]}
          onPress={() => onSelect(t.key)}
          accessibilityRole="button"
          accessibilityLabel={`${t.count ?? "loading"} ${t.label}. ${s.hint(t.label)}`}
        >
          <AppText variant="h2" color={t.alert ? tonePalette.amber.fg : t.on ? colors.forest : colors.ink}>
            {t.count ?? '–'}
          </AppText>
          <AppText variant="caption" color={colors.inkSoft} maxFontSizeMultiplier={1.4} numberOfLines={1}>
            {t.label}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, paddingHorizontal: screenGutter },
  tile: { flex: 1, minHeight: 68, paddingVertical: 10, paddingHorizontal: 12, gap: 2, justifyContent: 'center', borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: 'transparent', ...shadow.card },
  tileOn: { borderColor: colors.forest },
  tileAlert: { backgroundColor: tonePalette.amber.bg },
});
