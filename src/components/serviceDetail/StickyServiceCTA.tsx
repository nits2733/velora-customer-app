import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { colors, screenGutter, shadow } from '@/theme';

interface Props {
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

/** Bottom bar that stays on screen while the page scrolls. The page adds matching bottom padding so nothing hides behind it. */
export const STICKY_CTA_HEIGHT = 88;

export function StickyServiceCTA({ primaryLabel, onPrimary, secondaryLabel, onSecondary }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + 10 }]}>
      {secondaryLabel && onSecondary ? (
        <View style={styles.secondary}>
          <Button label={secondaryLabel} variant="quiet" onPress={onSecondary} />
        </View>
      ) : null}
      <View style={styles.primary}>
        <Button label={primaryLabel} onPress={onPrimary} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 10,
    paddingTop: 12,
    paddingHorizontal: screenGutter,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    ...shadow.floating,
  },
  secondary: { flex: 4 },
  primary: { flex: 6 },
});
