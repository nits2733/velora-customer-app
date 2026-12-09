import { useEffect, useState } from 'react';
import { StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { colors, fonts } from '@/theme';

const SLIDE = 12;

interface Props {
  items: string[];
  /** Cycling pauses while false. */
  active: boolean;
  intervalMs?: number;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

/**
 * Suggestion text that changes every few seconds: the old line slides up and fades out while the next slides up into its place.
 * It is decoration over an empty input, so it ignores touches and is hidden from screen readers. With reduced motion it just swaps.
 */
export function RotatingPlaceholder({ items, active, intervalMs = 3200, style, textStyle }: Props) {
  const reduce = useReducedMotion();
  const count = items.length;
  const [i, setI] = useState(0);
  const p = useSharedValue(1);

  useEffect(() => {
    if (!active || count < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % count), intervalMs);
    return () => clearInterval(t);
  }, [active, count, intervalMs]);

  useEffect(() => {
    if (reduce) {
      p.set(1);
      return;
    }
    p.set(0);
    p.set(withTiming(1, { duration: 420, easing: Easing.out(Easing.cubic) }));
  }, [i, reduce, p]);

  const incoming = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ translateY: (1 - p.value) * SLIDE }] }));
  const outgoing = useAnimatedStyle(() => ({ opacity: 1 - p.value, transform: [{ translateY: -p.value * SLIDE }] }));

  if (!count) return null;
  const current = items[i % count];
  const previous = items[(i - 1 + count) % count];
  return (
    <View pointerEvents="none" style={[styles.box, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {count > 1 && !reduce ? (
        <Animated.Text numberOfLines={1} style={[styles.text, textStyle, styles.layer, outgoing]}>
          {previous}
        </Animated.Text>
      ) : null}
      <Animated.Text numberOfLines={1} style={[styles.text, textStyle, incoming]}>
        {current}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { justifyContent: 'center' },
  layer: { position: 'absolute', left: 0, right: 0 },
  text: { fontFamily: fonts.sans, fontSize: 14, color: colors.inkMuted },
});
