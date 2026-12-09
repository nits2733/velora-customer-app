import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { colors } from '@/theme';

/** Fades and lifts its content in once, a beat after the previous index. Plays nothing when reduced motion is on. */
export function EntranceFade({ index = 0, children, style }: { index?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    if (!reduce) p.set(withDelay(index * 90, withTiming(1, { duration: 480, easing: Easing.out(Easing.cubic) })));
  }, [index, reduce, p]);
  const anim = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ translateY: (1 - p.value) * 14 }] }));
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}

/** Eases its content up and away as the page scrolls, so the greeting hands over to the content below it. */
export function ScrollFade({ scrollY, distance = 140, children, style }: { scrollY: SharedValue<number>; distance?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const anim = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, distance], [1, 0.1], Extrapolation.CLAMP),
    transform: [{ translateY: interpolate(scrollY.value, [0, distance], [0, -14], Extrapolation.CLAMP) }],
  }));
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}

/** A page-coloured strip under the phone's status bar that fades in once content starts scrolling beneath it. */
export function StatusBarScrim({ scrollY, height }: { scrollY: SharedValue<number>; height: number }) {
  const anim = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.value, [0, 48], [0, 1], Extrapolation.CLAMP) }));
  if (height <= 0) return null;
  return <Animated.View pointerEvents="none" style={[styles.scrim, { height }, anim]} />;
}

function Blob({ color, size, style, delay, reduce }: { color: string; size: number; style: ViewStyle; delay: number; reduce: boolean }) {
  const p = useSharedValue(0.5);
  useEffect(() => {
    if (reduce) return;
    const ease = Easing.inOut(Easing.sin);
    p.set(withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: 5200, easing: ease }), withTiming(0, { duration: 5200, easing: ease })), -1)));
  }, [reduce, delay, p]);
  const anim = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(p.value, [0, 1], [-14, 14]) }, { translateY: interpolate(p.value, [0, 1], [10, -10]) }, { scale: interpolate(p.value, [0, 1], [0.94, 1.08]) }],
  }));
  return <Animated.View style={[styles.blob, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }, style, anim]} />;
}

/** Two soft colour washes that drift slowly behind the greeting. Decorative only. */
export function DriftingGlow() {
  const reduce = useReducedMotion();
  return (
    <Animated.View pointerEvents="none" style={styles.glow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Blob color={colors.peach} size={190} style={{ top: -30, right: -70 }} delay={0} reduce={reduce} />
      <Blob color={colors.mint} size={150} style={{ top: 60, left: -80 }} delay={900} reduce={reduce} />
    </Animated.View>
  );
}

type LoopProps = { children: ReactNode; style?: StyleProp<ViewStyle> };

/** Eases from 0 to 1 and back, forever, with a sine curve. Stays at rest with reduced motion. */
function useLoop(duration: number, delay = 0) {
  const reduce = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    const ease = Easing.inOut(Easing.sin);
    p.set(withDelay(delay, withRepeat(withSequence(withTiming(1, { duration, easing: ease }), withTiming(0, { duration, easing: ease })), -1)));
  }, [reduce, duration, delay, p]);
  return p;
}

/** Rocks gently from side to side, like a leaf in a breeze. */
export function Sway({ children, style, degrees = 9, duration = 2200 }: LoopProps & { degrees?: number; duration?: number }) {
  const p = useLoop(duration);
  const anim = useAnimatedStyle(() => ({ transform: [{ rotate: `${interpolate(p.value, [0, 1], [-degrees, degrees])}deg` }] }));
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}

/** Breathes in and out, so a small badge draws the eye without flashing. */
export function Pulse({ children, style, to = 1.14, duration = 900 }: LoopProps & { to?: number; duration?: number }) {
  const p = useLoop(duration);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(p.value, [0, 1], [1, to]) }] }));
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}

/** Slides a little to the right and back, pointing the way forward. */
export function Nudge({ children, style, distance = 5, duration = 700 }: LoopProps & { distance?: number; duration?: number }) {
  const p = useLoop(duration, 600);
  const anim = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(p.value, [0, 1], [0, distance]) }] }));
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}

/** Rings once, shortly after it appears: a quick shake that says there is something new. */
export function Wiggle({ children, style, active = true }: LoopProps & { active?: boolean }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduce || !active) return;
    const t = (to: number) => withTiming(to, { duration: 110 });
    p.set(withDelay(700, withSequence(t(1), t(-1), t(0.7), t(-0.7), t(0.35), t(0))));
  }, [reduce, active, p]);
  const anim = useAnimatedStyle(() => ({ transform: [{ rotate: `${p.value * 16}deg` }] }));
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}

/** A soft band of light that sweeps across its parent now and then. The parent must clip it (overflow hidden). */
export function Shimmer({ width, period = 4600 }: { width: number; period?: number }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    p.set(withRepeat(withTiming(1, { duration: period, easing: Easing.inOut(Easing.sin) }), -1));
  }, [reduce, period, p]);
  const anim = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(p.value, [0, 0.4, 1], [-120, width + 60, width + 60]) }, { rotate: '18deg' }] }));
  if (reduce) return null;
  return (
    <Animated.View pointerEvents="none" style={[styles.shimmer, anim]}>
      <LinearGradient colors={['transparent', 'rgba(255,255,255,0.22)', 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shimmer: { position: 'absolute', top: -20, bottom: -20, width: 70 },
  scrim: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: colors.bg, zIndex: 20 },
  glow: { ...StyleSheet.absoluteFill },
  blob: { position: 'absolute', opacity: 0.35 },
});
