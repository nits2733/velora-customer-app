import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Pressable } from '@/components/ui/Pressable';
import type { Option, RoomWorkConfig } from '@/content/serviceDetails/types';
import type { Brief } from '@/state/briefStore';
import { colors, fonts, radius } from '@/theme';

const NOTE_MAX = 300;

export const workOptionsFor = (config: RoomWorkConfig, roomId: string): Option[] => config.byRoom[roomId] ?? config.fallback;

interface Props {
  config: RoomWorkConfig;
  /** The rooms the customer picked, as options so each keeps its label. */
  rooms: Option[];
  roomWork: Brief['roomWork'];
  onChange: (roomId: string, value: { work?: string[]; note?: string }) => void;
  /** Gives every selected room the work list of the room that asked. */
  onApplyToAll: (roomId: string) => void;
}

/** One expandable card per chosen room: what work it needs and anything specific, so the brief is room by room. */
export function RoomRequirements({ config, rooms, roomWork, onChange, onApplyToAll }: Props) {
  // Open the first room that still needs an answer; the rest stay folded until tapped.
  const [open, setOpen] = useState<Record<string, boolean>>({});
  if (!rooms.length) return null;
  const firstEmpty = rooms.find((r) => !(roomWork[r.id]?.work.length || roomWork[r.id]?.note.trim()))?.id;

  return (
    <View style={styles.wrap}>
      <AppText variant="bodyStrong" accessibilityRole="header">
        What does each space need? *
      </AppText>
      {rooms.map((room) => {
        const value = roomWork[room.id] ?? { work: [], note: '' };
        const options = workOptionsFor(config, room.id);
        const expanded = open[room.id] ?? room.id === firstEmpty;
        const summary = value.work.length
          ? value.work.map((id) => options.find((o) => o.id === id)?.label ?? id).join(' · ')
          : value.note.trim()
            ? 'Notes added'
            : 'Choose the work needed';
        return (
          <View key={room.id} style={[styles.card, expanded && styles.cardOpen]}>
            <Pressable
              onPress={() => setOpen({ ...open, [room.id]: !expanded })}
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              accessibilityLabel={`${room.label}. ${summary}`}
              style={styles.head}
            >
              <View style={styles.flex}>
                <AppText variant="h3">{room.label}</AppText>
                <AppText variant="caption" color={value.work.length || value.note.trim() ? colors.forestDeep : colors.inkMuted} numberOfLines={2}>
                  {summary}
                </AppText>
              </View>
              <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color={colors.inkSoft} />
            </Pressable>

            {expanded ? (
              <View style={styles.body}>
                <AppText variant="caption" color={colors.inkSoft}>
                  Work required in this room
                </AppText>
                <View style={styles.chips}>
                  {options.map((o) => (
                    <Chip
                      key={o.id}
                      label={o.label}
                      selected={value.work.includes(o.id)}
                      onPress={() =>
                        onChange(room.id, { work: value.work.includes(o.id) ? value.work.filter((w) => w !== o.id) : [...value.work, o.id] })
                      }
                    />
                  ))}
                </View>
                <TextInput
                  value={value.note}
                  onChangeText={(note) => onChange(room.id, { note })}
                  multiline
                  textAlignVertical="top"
                  maxLength={NOTE_MAX}
                  placeholder="Anything specific for this room? For example: a TV unit with concealed storage"
                  placeholderTextColor={colors.inkMuted}
                  accessibilityLabel={`Specific requirements for ${room.label}`}
                  style={styles.note}
                />
                {rooms.length > 1 && value.work.length ? (
                  <Button label="Use this work for all selected rooms" variant="quiet" onPress={() => onApplyToAll(room.id)} />
                ) : null}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  flex: { flex: 1 },
  card: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, overflow: 'hidden' },
  cardOpen: { borderColor: colors.forest },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, minHeight: 60 },
  body: { gap: 10, paddingHorizontal: 14, paddingBottom: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  note: { minHeight: 64, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, padding: 12, fontFamily: fonts.sans, fontSize: 14, color: colors.ink },
});
