import { Feather } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Pressable } from '@/components/ui/Pressable';
import { closing } from '@/content/services';
import { colors, radius, screenGutter } from '@/theme';

interface Props {
  onRequest: () => void;
  onProjects: () => void;
}

/** One dominant action, one quiet alternative. */
export function RequestCta({ onRequest, onProjects }: Props) {
  return (
    <View style={styles.card}>
      <AppText variant="h1" color={colors.white} accessibilityRole="header">
        {closing.title}
      </AppText>
      <AppText variant="body" color={colors.white} style={styles.body}>
        {closing.body}
      </AppText>
      <Button label={closing.primary} variant="light" onPress={onRequest} right={<Feather name="arrow-right" size={16} color={colors.forestDeep} />} />
      <Pressable style={styles.link} onPress={onProjects} accessibilityRole="button" accessibilityLabel={closing.secondary}>
        <AppText variant="captionStrong" color={colors.white}>
          {closing.secondary}
        </AppText>
        <Feather name="arrow-right" size={13} color={colors.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: screenGutter, padding: 22, gap: 12, borderRadius: radius.xl, backgroundColor: colors.forest, alignSelf: 'center', width: '100%', maxWidth: 1100 },
  body: { opacity: 0.92 },
  link: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
});
