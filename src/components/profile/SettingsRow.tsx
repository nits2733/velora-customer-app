import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import type { IconName } from '@/content/services';
import { colors, radius, screenGutter } from '@/theme';

interface Props {
  icon: IconName;
  label: string;
  /** Short status on the right, e.g. "3 unread". It is part of the accessible name. */
  value?: string;
  onPress: () => void;
  destructive?: boolean;
}

/** One tappable line of the Profile list: icon, label, optional status, chevron. 56px tall for an easy target. Lives inside a SettingsGroup. */
export function SettingsRow({ icon, label, value, onPress, destructive }: Props) {
  const color = destructive ? colors.danger : colors.ink;
  return (
    <Pressable style={styles.row} onPress={onPress} accessibilityRole="button" accessibilityLabel={value ? `${label}, ${value}` : label}>
      <View style={[styles.icon, destructive && styles.iconDanger]}>
        <Feather name={icon} size={18} color={destructive ? colors.danger : colors.forest} />
      </View>
      <AppText variant="bodyStrong" color={color} style={styles.label}>
        {label}
      </AppText>
      {value ? (
        <AppText variant="captionStrong" color={colors.forestDeep} style={styles.value}>
          {value}
        </AppText>
      ) : null}
      <Feather name="chevron-right" size={18} color={colors.inkMuted} />
    </Pressable>
  );
}

/** A titled card holding related rows, separated by hairlines. Empty children render nothing. */
export function SettingsGroup({ title, children }: { title?: string; children: React.ReactNode }) {
  const rows = (Array.isArray(children) ? children : [children]).filter(Boolean);
  if (!rows.length) return null;
  return (
    <View style={styles.group}>
      {title ? (
        <AppText variant="eyebrow" color={colors.clay} accessibilityRole="header" style={styles.groupTitle}>
          {title.toUpperCase()}
        </AppText>
      ) : null}
      <View style={styles.card}>
        {rows.map((row, i) => (
          <View key={i} style={i > 0 ? styles.divided : undefined}>
            {row}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 8 },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.forestSoft },
  iconDanger: { backgroundColor: colors.dangerSoft },
  label: { flex: 1 },
  value: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.pill, backgroundColor: colors.forestSoft, overflow: 'hidden' },
  group: { marginHorizontal: screenGutter, gap: 8 },
  groupTitle: { paddingHorizontal: 4 },
  card: { borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
});
