import { StyleSheet, View } from 'react-native';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';
import { TopBar } from '@/components/layout/TopBar';
import { DriftingGlow, EntranceFade, ScrollFade } from '@/components/motion/HeaderMotion';
import { AppText } from '@/components/ui/AppText';
import { colors, screenGutter } from '@/theme';

interface Props {
  firstName?: string;
  city?: string;
  unread?: number;
  /** Scroll position of the page. When given, the greeting eases away as you scroll. */
  scrollY?: SharedValue<number>;
}

function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export function HomeHeader({ firstName, city, unread, scrollY }: Props) {
  const still = useSharedValue(0);
  return (
    <View style={styles.wrap}>
      <DriftingGlow />
      <EntranceFade index={0}>
        <TopBar city={city} unread={unread} lively />
      </EntranceFade>
      <ScrollFade scrollY={scrollY ?? still} style={styles.greet}>
        <EntranceFade index={1}>
          <AppText variant="display" accessibilityRole="header">
            {greeting()}
            {firstName ? `,\n${firstName}` : ''}
          </AppText>
        </EntranceFade>
        <EntranceFade index={2}>
          <AppText variant="body" color={colors.inkSoft} style={styles.tag}>
            Let&apos;s craft your sanctuary today.
          </AppText>
        </EntranceFade>
      </ScrollFade>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  greet: { paddingHorizontal: screenGutter },
  tag: { marginTop: 4 },
});
