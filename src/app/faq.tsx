import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FAQAccordion } from '@/components/services/FAQAccordion';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Pressable } from '@/components/ui/Pressable';
import { faqs } from '@/content/marketing';
import { strings } from '@/content/strings';
import { useSupport } from '@/hooks/useSupport';
import { colors, radius, screenGutter } from '@/theme';

/** The common questions in one place, reachable from Profile. Same answers as the Services page, so they cannot disagree. */
export default function FaqScreen() {
  const insets = useSafeAreaInsets();
  const support = useSupport();
  const t = strings.faq;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/profile'));

  return (
    <View style={styles.root}>
      <View style={[styles.bar, { paddingTop: insets.top + 6 }]}>
        <Pressable style={styles.back} onPress={back} accessibilityRole="button" accessibilityLabel={strings.detail.back}>
          <Feather name="arrow-left" size={22} color={colors.ink} />
        </Pressable>
        <AppText variant="h1" accessibilityRole="header">
          {t.title}
        </AppText>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 40, gap: 20 }} showsVerticalScrollIndicator={false}>
        <FAQAccordion items={faqs} />
        <View style={styles.help}>
          <AppText variant="bodyStrong">{t.stillTitle}</AppText>
          <AppText variant="caption" color={colors.inkSoft}>
            {t.stillBody}
          </AppText>
          <Button label={strings.profile.support.action} variant="quiet" onPress={() => support.open('faq')} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: screenGutter, paddingBottom: 12 },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginLeft: -10 },
  help: { marginHorizontal: screenGutter, padding: 16, gap: 8, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted },
});
