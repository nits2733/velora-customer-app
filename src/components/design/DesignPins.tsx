import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import type { DesignPin } from '@/types/explore';
import { colors, radius, screenGutter, shadow } from '@/theme';
import { pinPosition } from '@/utils/pins';

const PIN = 30;

/** The admin's numbered pins over the cover photo. A pin that would fall in a cropped-off part of the photo is not drawn. */
export function PinsOverlay({ pins, box, aspect, openIndex, onOpen }: { pins: readonly DesignPin[]; box: { width: number; height: number }; aspect: number | null; openIndex: number | null; onOpen: (index: number | null) => void }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {pins.map((pin, i) => {
        const at = pinPosition(pin, box, aspect);
        if (!at) return null;
        const active = openIndex === i;
        return (
          <Pressable
            key={`${i}-${pin.title}`}
            style={[styles.hit, { left: at.left - PIN / 2 - 7, top: at.top - PIN / 2 - 7 }]}
            onPress={() => onOpen(active ? null : i)}
            accessibilityRole="button"
            accessibilityLabel={`${pin.title}, detail ${i + 1} of ${pins.length}`}
            accessibilityState={{ selected: active }}
          >
            <View style={[styles.pin, active && styles.pinActive]}>
              <AppText variant="captionStrong" color={active ? colors.white : colors.forestDeep}>
                {i + 1}
              </AppText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

/** The open pin's text, as a card at the foot of the photo. */
export function PinCaption({ pin, number, onClose, bottom }: { pin: DesignPin; number: number; onClose: () => void; bottom: number }) {
  return (
    <View style={[styles.caption, { bottom }]} accessibilityLiveRegion="polite">
      <View style={styles.badge}>
        <AppText variant="captionStrong" color={colors.white}>
          {number}
        </AppText>
      </View>
      <View style={styles.copy}>
        <AppText variant="bodyStrong">{pin.title}</AppText>
        {pin.body ? (
          <AppText variant="caption" color={colors.inkSoft}>
            {pin.body}
          </AppText>
        ) : null}
      </View>
      <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={`Close ${pin.title}`} hitSlop={10}>
        <Feather name="x" size={16} color={colors.inkSoft} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  hit: { position: 'absolute', width: PIN + 14, height: PIN + 14, alignItems: 'center', justifyContent: 'center' },
  pin: { width: PIN, height: PIN, borderRadius: PIN / 2, backgroundColor: colors.white, borderWidth: 2, borderColor: colors.white, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  pinActive: { backgroundColor: colors.forest },
  caption: { position: 'absolute', left: screenGutter, right: screenGutter, flexDirection: 'row', gap: 10, alignItems: 'flex-start', padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.floating },
  badge: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.forest, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: 2 },
});
