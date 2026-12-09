import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import type { FAQItem } from '@/types/content';
import { track } from '@/utils/analytics';
import { colors, radius, screenGutter, shadow } from '@/theme';

/**
 * One item open at a time; the list reflows with a short layout transition. With `limit`, only that many questions show at
 * first, followed by a button that shows the rest.
 */
export function FAQAccordion({ items, limit }: { items: FAQItem[]; limit?: number }) {
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const shown = limit && !all ? items.slice(0, limit) : items;
  const hidden = items.length - shown.length;
  const toggle = (id: string) => {
    const next = open === id ? null : id;
    setOpen(next);
    track({ name: 'faq_toggled', id, open: next === id });
  };

  return (
    <View style={styles.list}>
      {shown.map((f) => {
        const isOpen = open === f.id;
        return (
          <Animated.View key={f.id} layout={LinearTransition.duration(220)} style={styles.item}>
            <Pressable
              style={styles.head}
              scaleTo={0.99}
              onPress={() => toggle(f.id)}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              accessibilityLabel={f.question}
            >
              <AppText variant="bodyStrong" style={styles.q}>
                {f.question}
              </AppText>
              <Feather name={isOpen ? 'minus' : 'plus'} size={18} color={colors.forest} accessibilityElementsHidden />
            </Pressable>
            {isOpen ? (
              <Animated.View entering={FadeIn.duration(200)}>
                <AppText variant="caption" color={colors.inkSoft} style={styles.a}>
                  {f.answer}
                </AppText>
              </Animated.View>
            ) : null}
          </Animated.View>
        );
      })}
      {hidden > 0 ? (
        <Pressable style={styles.more} onPress={() => setAll(true)} accessibilityRole="button" accessibilityLabel={`Show all ${items.length} questions`}>
          <AppText variant="captionStrong" color={colors.forest}>
            Show all {items.length} questions
          </AppText>
          <Feather name="chevron-down" size={16} color={colors.forest} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { marginHorizontal: screenGutter, gap: 10 },
  item: { borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  head: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  q: { flex: 1 },
  more: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  a: { paddingHorizontal: 16, paddingBottom: 16 },
});
