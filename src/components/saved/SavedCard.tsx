import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { HeartButton } from '@/components/ui/HeartButton';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import type { SavedEntry } from '@/content/saved';
import { colors, radius } from '@/theme';

/** One saved item: photo (or its colour), title, one line, and a filled heart that removes it. The heart is a sibling of the card button. */
export const SavedCard = memo(function SavedCard({ entry, width, onOpen, onRemove }: { entry: SavedEntry; width: number; onOpen: (e: SavedEntry) => void; onRemove: (key: string) => void }) {
  const h = Math.round((width * 4) / 3);
  return (
    <View style={{ width }}>
      <Pressable
        style={styles.card}
        haptic
        onPress={() => onOpen(entry)}
        accessibilityRole="button"
        accessibilityLabel={[entry.title, entry.subtitle].filter(Boolean).join('. ')}
      >
        {entry.image ? (
          <RemoteImage src={entry.image} width={width} height={h} style={{ width, height: h }} />
        ) : (
          <View style={{ width, height: h, backgroundColor: entry.tint }} />
        )}
        <View style={styles.body}>
          <AppText variant="bodyStrong" numberOfLines={2}>
            {entry.title}
          </AppText>
          {entry.subtitle ? (
            <AppText variant="caption" color={colors.inkSoft} numberOfLines={2}>
              {entry.subtitle}
            </AppText>
          ) : null}
        </View>
      </Pressable>
      <View style={styles.heart}>
        <HeartButton saved onToggle={() => onRemove(entry.key)} />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  body: { padding: 10, gap: 2, minHeight: 64 },
  heart: { position: 'absolute', top: 8, right: 8 },
});
