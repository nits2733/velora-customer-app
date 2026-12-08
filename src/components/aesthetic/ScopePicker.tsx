import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { colors, radius, shadow } from '@/theme';
import { scopes, type ProjectScope } from '@/utils/aestheticBrief';

interface Props {
  value: ProjectScope;
  onChange: (scope: ProjectScope) => void;
}

/** What are you planning: the whole home, some rooms or one piece of work. The price and the request both depend on it. */
export function ScopePicker({ value, onChange }: Props) {
  return (
    <View style={styles.cards} accessibilityRole="radiogroup">
      {scopes.map((s) => {
        const on = value === s.id;
        return (
          <Pressable
            key={s.id}
            style={[styles.card, on && styles.cardOn]}
            onPress={() => onChange(s.id)}
            haptic
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${s.label}. ${s.body}`}
          >
            <AppText variant="bodyStrong" color={on ? colors.forestDeep : colors.ink}>
              {s.label}
            </AppText>
            <AppText variant="caption" color={colors.inkSoft}>
              {s.body}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  cards: { gap: 8 },
  card: { gap: 2, padding: 14, borderRadius: radius.lg, borderWidth: 2, borderColor: 'transparent', backgroundColor: colors.white, ...shadow.card },
  cardOn: { borderColor: colors.forest, backgroundColor: colors.forestSoft },
});
