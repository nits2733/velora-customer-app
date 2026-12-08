import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Pressable } from '@/components/ui/Pressable';
import { aestheticRooms, aesthetics, type Aesthetic } from '@/content/aesthetics';
import { aestheticStore, type AestheticDraft } from '@/state/aestheticStore';
import { colors, radius, screenGutter, shadow } from '@/theme';
import { applyLabel, scopes, selectionSummary } from '@/utils/aestheticBrief';

interface Props {
  aesthetic: Aesthetic;
  draft: AestheticDraft;
  onApply: () => void;
}

/**
 * Not everyone wants the whole look in every room. Choose what you are planning, how closely to follow the look and, for
 * selected rooms, which style each room gets. The summary and the button say what has been chosen. This is the one place
 * that turns the style into a request.
 */
export function Personaliser({ aesthetic, draft, onApply }: Props) {
  const intensity = aesthetic.intensities.find((i) => i.id === draft.intensity);
  const summary = selectionSummary(aesthetic, draft);
  const picking = draft.scope === 'rooms';

  return (
    <View style={styles.wrap}>
      <View style={styles.group}>
        <AppText variant="h3" accessibilityRole="header">
          What are you planning?
        </AppText>
        <View style={styles.chips}>
          {scopes.map((s) => (
            <Chip key={s.id} label={s.label} selected={draft.scope === s.id} onPress={() => aestheticStore.setScope(aesthetic.id, s.id)} />
          ))}
        </View>
      </View>

      <View style={styles.group}>
        <AppText variant="h3" accessibilityRole="header">
          How closely would you like your home to follow this look?
        </AppText>
        <View style={styles.cards} accessibilityRole="radiogroup">
          {aesthetic.intensities.map((i) => {
            const on = draft.intensity === i.id;
            return (
              <Pressable
                key={i.id}
                style={[styles.card, on && styles.cardOn]}
                onPress={() => aestheticStore.setIntensity(aesthetic.id, i.id)}
                haptic
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${i.label}. ${i.body}`}
              >
                <AppText variant="bodyStrong" color={on ? colors.forestDeep : colors.ink}>
                  {i.label}
                </AppText>
                <AppText variant="caption" color={colors.inkSoft}>
                  {i.body}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      {picking ? (
        <View style={styles.group}>
          <AppText variant="h3" accessibilityRole="header">
            Which rooms are part of your project?
          </AppText>
          <AppText variant="caption" color={colors.inkSoft}>
            Leave out any room you would like to keep as it is.
          </AppText>
          <View style={styles.chips}>
            {aestheticRooms.map((room) => (
              <Chip key={room} label={room} selected={draft.rooms.includes(room)} onPress={() => aestheticStore.toggleRoom(aesthetic.id, room)} />
            ))}
          </View>
          {draft.rooms.map((room) => (
            <View key={room} style={styles.roomStyle}>
              <AppText variant="captionStrong">Style for {room}</AppText>
              <View style={styles.chips}>
                {aesthetics.map((a) => (
                  <Chip
                    key={a.id}
                    label={a.short}
                    selected={(draft.roomStyles[room] ?? aesthetic.id) === a.id}
                    onPress={() => aestheticStore.setRoomStyle(aesthetic.id, room, a.id)}
                  />
                ))}
              </View>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.brief} accessibilityLiveRegion="polite">
        <AppText variant="eyebrow" color={colors.clay}>
          Your plan
        </AppText>
        <AppText variant="bodyStrong">{summary.headline}</AppText>
        <AppText variant="caption" color={colors.inkSoft}>
          {intensity?.label}. {summary.detail}
        </AppText>
        {draft.materials.length ? (
          <AppText variant="caption" color={colors.forestDeep}>
            {draft.materials.length} saved selection{draft.materials.length === 1 ? '' : 's'} from your moodboard will go with your request.
          </AppText>
        ) : null}
      </View>

      <Button label={applyLabel(aesthetic, draft)} variant={summary.ready ? 'primary' : 'quiet'} onPress={summary.ready ? onApply : () => undefined} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 20, paddingHorizontal: screenGutter },
  group: { gap: 8 },
  cards: { gap: 8 },
  card: { gap: 2, padding: 14, borderRadius: radius.lg, borderWidth: 2, borderColor: 'transparent', backgroundColor: colors.surface, ...shadow.card },
  cardOn: { borderColor: colors.forest, backgroundColor: colors.forestSoft },
  chips: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  roomStyle: { gap: 4, padding: 12, borderRadius: radius.md, backgroundColor: colors.surface },
  brief: { gap: 2, padding: 14, borderRadius: radius.lg, backgroundColor: colors.forestSoft },
});
