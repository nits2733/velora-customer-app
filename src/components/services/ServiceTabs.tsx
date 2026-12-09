import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { discovery, type IconName } from '@/content/services';
import { colors, radius, screenGutter } from '@/theme';

export type ServiceMode = 'individual' | 'full';

/** Two selectable cards: one specific job, or a multi-service home project. The chosen one is filled and shows a tick. */
export function ServiceTabs({ mode, onChange }: { mode: ServiceMode; onChange: (m: ServiceMode) => void }) {
  const items: { key: ServiceMode; icon: IconName; title: string; hint: string; body: string }[] = [
    { key: 'individual', icon: 'tool', ...discovery.individual },
    { key: 'full', icon: 'home', ...discovery.full },
  ];
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {items.map((i) => {
        const on = mode === i.key;
        const fg = on ? colors.white : colors.ink;
        const soft = on ? colors.white : colors.inkSoft;
        return (
          <Pressable
            key={i.key}
            style={[styles.card, on && styles.on]}
            haptic
            onPress={() => onChange(i.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${i.title}. ${i.hint}. ${i.body}`}
          >
            <View style={styles.top}>
              <View style={[styles.icon, on && styles.iconOn]}>
                <Feather name={i.icon} size={18} color={on ? colors.white : colors.forest} accessibilityElementsHidden />
              </View>
              <View style={[styles.tick, on && styles.tickOn]}>{on ? <Feather name="check" size={12} color={colors.forest} /> : null}</View>
            </View>
            <AppText variant="eyebrow" color={on ? colors.mint : colors.clay}>
              {i.hint.toUpperCase()}
            </AppText>
            <AppText variant="h3" color={fg}>
              {i.title}
            </AppText>
            <AppText variant="caption" color={soft} style={on ? styles.softOn : undefined}>
              {i.body}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, marginHorizontal: screenGutter, alignSelf: 'center', width: '100%', maxWidth: 1100 },
  card: { flex: 1, gap: 3, padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border },
  on: { backgroundColor: colors.forest, borderColor: colors.forest },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  icon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.forestSoft, alignItems: 'center', justifyContent: 'center' },
  iconOn: { backgroundColor: 'rgba(255,255,255,0.18)' },
  tick: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  tickOn: { backgroundColor: colors.mint, borderColor: colors.mint },
  softOn: { opacity: 0.9 },
});
