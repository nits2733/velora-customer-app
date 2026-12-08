import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Swatches } from '@/components/serviceDetail/Swatches';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import type { Aesthetic } from '@/content/aesthetics';
import { colors, radius, screenGutter, shadow } from '@/theme';
import { boardSummary, savedItems } from '@/utils/aestheticBrief';

interface Props {
  aesthetic: Aesthetic;
  /** Saved materials as `group:item`. */
  saved: string[];
  onToggle: (id: string) => void;
  signedIn: boolean;
}

/** Colours and materials as real swatches. Open a group to see its samples and save the ones you like to your moodboard. */
export function MaterialBoard({ aesthetic, saved, onToggle, signedIn }: Props) {
  const [open, setOpen] = useState<string | null>(aesthetic.materials[0]?.id ?? null);

  return (
    <View style={styles.wrap}>
      <AppText variant="caption" color={colors.inkSoft} style={styles.note}>
        Colours here are illustrations of the look, not exact shades. Real finishes vary by brand and light, and you choose them with your professional. Tap anything to save it to your moodboard.
      </AppText>
      {aesthetic.materials.map((group) => {
        const expanded = open === group.id;
        const picked = group.items.filter((i) => saved.includes(`${group.id}:${i.id}`)).length;
        return (
          <View key={group.id} style={[styles.group, expanded && styles.groupOpen]}>
            <Pressable
              onPress={() => setOpen(expanded ? null : group.id)}
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              accessibilityLabel={`${group.label}. ${group.summary}`}
              style={styles.head}
            >
              <View style={styles.flex}>
                <AppText variant="h3">{group.label}</AppText>
                <AppText variant="caption" color={colors.inkSoft} numberOfLines={2}>
                  {group.summary}
                </AppText>
              </View>
              <Swatches colours={group.items.map((i) => i.hex)} />
              <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color={colors.inkSoft} />
            </Pressable>
            {expanded ? (
              <View style={styles.items}>
                <View style={styles.facts}>
                  <AppText variant="captionStrong">Where it is used</AppText>
                  <AppText variant="caption" color={colors.inkSoft}>
                    {group.usedIn}
                  </AppText>
                </View>
                {group.items.map((item) => {
                  const id = `${group.id}:${item.id}`;
                  const on = saved.includes(id);
                  return (
                    <Pressable
                      key={id}
                      onPress={() => onToggle(id)}
                      haptic
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: on }}
                      accessibilityLabel={`${item.label}. ${item.about}. ${on ? 'Saved to your moodboard' : 'Save to your moodboard'}`}
                      style={[styles.item, on && styles.itemOn]}
                    >
                      <View style={[styles.chip, { backgroundColor: item.hex }]} />
                      <View style={styles.flex}>
                        <AppText variant="captionStrong">{item.label}</AppText>
                        <AppText variant="caption" color={colors.inkSoft}>
                          {item.about}
                        </AppText>
                      </View>
                      <Feather name={on ? 'check-circle' : 'plus-circle'} size={20} color={on ? colors.forest : colors.inkMuted} />
                    </Pressable>
                  );
                })}
                <View style={styles.facts}>
                  <AppText variant="captionStrong">{group.kind === 'colour' ? 'Using these colours' : 'Other ways to get this look'}</AppText>
                  <AppText variant="caption" color={colors.inkSoft}>
                    {group.alternatives}
                  </AppText>
                </View>
                {picked ? (
                  <AppText variant="caption" color={colors.forestDeep}>
                    {picked} saved from {group.label.toLowerCase()}
                  </AppText>
                ) : null}
              </View>
            ) : null}
          </View>
        );
      })}
      <View style={styles.board} accessibilityLiveRegion="polite">
        <AppText variant="eyebrow" color={colors.clay}>
          Your moodboard
        </AppText>
        <AppText variant="bodyStrong">{boardSummary(aesthetic, saved) || 'Save materials you like and they go with your request.'}</AppText>
        {saved.length ? (
          <View style={styles.names}>
            {savedItems(aesthetic, saved).map((s) => (
              <Pressable
                key={s.id}
                onPress={() => onToggle(s.id)}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${s.label} from your moodboard`}
                style={styles.name}
              >
                <View style={[styles.dot, { backgroundColor: s.hex }]} />
                <AppText variant="caption">{s.label}</AppText>
                <Feather name="x" size={14} color={colors.inkSoft} />
              </Pressable>
            ))}
          </View>
        ) : null}
        <AppText variant="caption" color={colors.inkMuted}>
          {signedIn ? 'Saved to your account, on every device you sign in on.' : 'Saved on this device. Sign in to keep it with your account.'}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10, paddingHorizontal: screenGutter },
  flex: { flex: 1 },
  note: { marginBottom: 2 },
  facts: { gap: 2, padding: 10, borderRadius: radius.md, backgroundColor: colors.bg },
  group: { borderRadius: radius.lg, borderWidth: 2, borderColor: 'transparent', backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  groupOpen: { borderColor: colors.forest },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, minHeight: 64 },
  items: { gap: 8, paddingHorizontal: 14, paddingBottom: 14 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, padding: 10, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white },
  itemOn: { borderColor: colors.forest, backgroundColor: colors.forestSoft },
  chip: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)' },
  board: { gap: 6, padding: 14, borderRadius: radius.lg, backgroundColor: colors.forestSoft },
  names: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  name: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36, paddingHorizontal: 10, borderRadius: radius.pill, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)' },
});
