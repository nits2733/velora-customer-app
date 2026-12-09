import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { FULL_HOME_ID } from '@/content/services';
import { colors, radius, screenGutter } from '@/theme';

/** The closing step: request one service, or start a whole-home project. */
export function ExploreCta() {
  return (
    <View style={styles.card}>
      <AppText variant="h1" color={colors.white} accessibilityRole="header">
        Ready to transform your home?
      </AppText>
      <AppText variant="body" color="rgba(255,255,255,0.85)">
        Tell us what you need. Grihvasu will take care of the rest.
      </AppText>
      <View style={styles.buttons}>
        <Button label="Request a Service" variant="light" onPress={() => router.push('/services')} />
        <Button label="Start a Home Project" variant="outline" onPress={() => router.push({ pathname: '/request/new', params: { service: FULL_HOME_ID } })} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: screenGutter, padding: 20, borderRadius: radius.xl, backgroundColor: colors.forestDeep, gap: 8 },
  buttons: { gap: 10, marginTop: 10 },
});
