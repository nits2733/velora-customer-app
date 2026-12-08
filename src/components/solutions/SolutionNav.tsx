import { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { colors, radius, screenGutter } from '@/theme';

export interface NavItem {
  id: string;
  label: string;
}

/**
 * A row of section links that stays at the top of the page while it scrolls. The one for the section on screen is filled in,
 * and the row scrolls sideways to keep it in view. Tapping a link scrolls the page to that section.
 */
export function SolutionNav({ items, active, onSelect, topInset = 0 }: { items: NavItem[]; active: string; onSelect: (id: string) => void; topInset?: number }) {
  const row = useRef<ScrollViewInstance>(null);
  const xs = useRef<Record<string, number>>({});

  useEffect(() => {
    const x = xs.current[active];
    if (x !== undefined) row.current?.scrollTo({ x: Math.max(0, x - screenGutter), animated: true });
  }, [active]);

  return (
    <View style={[styles.bar, { paddingTop: topInset }]} accessibilityRole="tablist">
      <ScrollView ref={row} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {items.map((i) => {
          const on = i.id === active;
          return (
            <Pressable
              key={i.id}
              onLayout={(e) => {
                xs.current[i.id] = e.nativeEvent.layout.x;
              }}
              onPress={() => onSelect(i.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={i.label}
              style={[styles.item, on && styles.itemOn]}
            >
              <AppText variant="captionStrong" color={on ? colors.white : colors.ink}>
                {i.label}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export const NAV_H = 52;

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.bg, borderBottomWidth: 1, borderBottomColor: colors.border },
  row: { alignItems: 'center', gap: 8, paddingHorizontal: screenGutter, height: NAV_H },
  item: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  itemOn: { backgroundColor: colors.forest, borderColor: colors.forest },
});
