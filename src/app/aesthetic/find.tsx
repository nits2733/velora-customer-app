import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AestheticPicture } from '@/components/aesthetic/AestheticPicture';
import { PaletteBands } from '@/components/serviceDetail/Swatches';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Pressable } from '@/components/ui/Pressable';
import { styleQuiz } from '@/content/aesthetics/styleQuiz';
import { colors, radius, screenGutter, shadow } from '@/theme';
import { quizComplete, suggestStyles, type QuizAnswers } from '@/utils/styleFinder';

/**
 * Find my interior style: a few questions about what you like to see, with no design words. It suggests styles and says why.
 * It never shows a match percentage. The colour bands are palettes of each look, not photographs of rooms.
 */
export default function FindStyleScreen() {
  const insets = useSafeAreaInsets();
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [showResult, setShowResult] = useState(false);
  const done = quizComplete(answers);
  const suggestions = suggestStyles(answers);

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32 }} showsVerticalScrollIndicator={false}>
        <View style={styles.head}>
          <Pressable
            style={styles.round}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Feather name="arrow-left" size={20} color={colors.ink} />
          </Pressable>
          <AppText variant="eyebrow" color={colors.clay}>
            Find my interior style
          </AppText>
          <AppText variant="display" accessibilityRole="header">
            What is your kind of home?
          </AppText>
          <AppText variant="body" color={colors.inkSoft}>
            Choose what appeals to you. You do not need to know any design names.
          </AppText>
        </View>

        {showResult && done ? (
          <View style={styles.pad}>
            <AppText variant="h2" accessibilityRole="header">
              Styles you might like
            </AppText>
            <AppText variant="caption" color={colors.inkSoft}>
              These are suggestions based on your answers, not a score. Open any of them to see what it looks like at home.
            </AppText>
            {suggestions.map((s, i) => (
              <Pressable
                key={s.aesthetic.id}
                style={styles.result}
                onPress={() => router.push({ pathname: '/aesthetic/[id]', params: { id: s.aesthetic.id } })}
                accessibilityRole="link"
                accessibilityLabel={`${i === 0 ? 'Best suggestion: ' : ''}${s.aesthetic.title}. ${s.aesthetic.tagline}. You said you like ${s.because.join(', ')}.`}
              >
                <AestheticPicture aesthetic={s.aesthetic} width={360} height={140} />
                <View style={styles.resultBody}>
                  <AppText variant="h3">{s.aesthetic.title}</AppText>
                  <AppText variant="caption" color={colors.inkSoft}>
                    {s.aesthetic.tagline}
                  </AppText>
                  {s.because.length ? (
                    <AppText variant="caption" color={colors.forestDeep}>
                      Because you like {s.because.join(', ')}.
                    </AppText>
                  ) : null}
                </View>
              </Pressable>
            ))}
            <Button
              label="Change my answers"
              variant="quiet"
              onPress={() => {
                setShowResult(false);
              }}
            />
          </View>
        ) : (
          <View style={styles.pad}>
            {styleQuiz.map((q, qi) => (
              <View key={q.id} style={styles.question}>
                <AppText variant="h3" accessibilityRole="header">
                  {qi + 1}. {q.question}
                </AppText>
                <View style={styles.options} accessibilityRole="radiogroup">
                  {q.options.map((o) => {
                    const on = answers[q.id] === o.id;
                    return (
                      <Pressable
                        key={o.id}
                        style={[styles.option, on && styles.optionOn]}
                        onPress={() => setAnswers((a) => ({ ...a, [q.id]: o.id }))}
                        haptic
                        accessibilityRole="radio"
                        accessibilityState={{ selected: on }}
                        accessibilityLabel={`${o.label}. ${o.hint}`}
                      >
                        <PaletteBands colours={o.colours} height={28} />
                        <View style={styles.optionBody}>
                          <AppText variant="bodyStrong" color={on ? colors.forestDeep : colors.ink}>
                            {o.label}
                          </AppText>
                          <AppText variant="caption" color={colors.inkSoft}>
                            {o.hint}
                          </AppText>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
            <Button label={done ? 'Show my styles' : `Answer all ${styleQuiz.length} questions to continue`} variant={done ? 'primary' : 'quiet'} onPress={done ? () => setShowResult(true) : () => undefined} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  head: { gap: 8, paddingHorizontal: screenGutter, paddingBottom: 16 },
  round: { width: 44, height: 44, borderRadius: radius.pill, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  pad: { gap: 16, paddingHorizontal: screenGutter },
  question: { gap: 10 },
  options: { gap: 8 },
  option: { borderRadius: radius.lg, borderWidth: 2, borderColor: 'transparent', backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  optionOn: { borderColor: colors.forest, backgroundColor: colors.forestSoft },
  optionBody: { gap: 2, padding: 12 },
  result: { borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  resultBody: { gap: 4, padding: 14 },
});
