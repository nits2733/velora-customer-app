import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { IMG } from '@/content/home';
import { CLOUD_IMG } from '@/content/images';
import { FULL_HOME_ID } from '@/content/services';
import { strings } from '@/content/strings';
import { useFavorites } from '@/hooks/useFavorites';
import { colors, radius, screenGutter, shadow } from '@/theme';

const GAP = 12;
const IMAGE_H = 104;

/** Headline that says what Grihvasu does, shown under the top bar and above the search. */
export function ExploreHeadline() {
  const { count } = useFavorites();
  return (
    <View style={styles.headline}>
      <View style={styles.titleRow}>
        <AppText variant="display" accessibilityRole="header" style={styles.title}>
          Everything your home needs
        </AppText>
        {count > 0 ? (
          <Pressable style={styles.saved} onPress={() => router.push('/saved')} accessibilityRole="button" accessibilityLabel={`${strings.saved.title}, ${count}`}>
            <Feather name="heart" size={14} color={colors.accentRed} />
            <AppText variant="captionStrong" color={colors.forestDeep}>
              {count}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      <AppText variant="body" color={colors.inkSoft}>
        Discover services, explore ideas and let Grihvasu take care of the work.
      </AppText>
    </View>
  );
}

interface Entry {
  key: string;
  title: string;
  body: string;
  image: string;
  icon: keyof typeof Feather.glyphMap;
  onPress: () => void;
}

/** The two ways to start: a complete home project, or one specific repair or installation. */
export function EntryCards() {
  const { width } = useWindowDimensions();
  const w = Math.floor((width - screenGutter * 2 - GAP) / 2);
  const entries: Entry[] = [
    {
      key: 'full',
      title: 'Full Home Services',
      body: 'Complete home projects',
      image: IMG.livingWarm,
      icon: 'home',
      onPress: () => router.push({ pathname: '/service/[id]', params: { id: FULL_HOME_ID } }),
    },
    {
      key: 'individual',
      title: 'Individual Services',
      body: 'Repairs and installations',
      image: CLOUD_IMG.popularCarpentryWardrobeStorage,
      icon: 'tool',
      onPress: () => router.push('/services'),
    },
  ];
  return (
    <View style={styles.entries}>
      {entries.map((e) => (
        <Pressable key={e.key} style={[styles.card, { width: w }]} onPress={e.onPress} accessibilityRole="button" accessibilityLabel={`${e.title}. ${e.body}. Explore services`}>
          <RemoteImage src={e.image} width={w} height={IMAGE_H} style={{ width: w, height: IMAGE_H }} />
          <View style={styles.body}>
            <View style={styles.icon}>
              <Feather name={e.icon} size={16} color={colors.forest} />
            </View>
            <AppText variant="bodyStrong" numberOfLines={2}>
              {e.title}
            </AppText>
            <AppText variant="caption" color={colors.inkSoft} numberOfLines={2}>
              {e.body}
            </AppText>
            <View style={styles.go}>
              <AppText variant="captionStrong" color={colors.forest}>
                Explore services
              </AppText>
              <Feather name="arrow-right" size={13} color={colors.forest} />
            </View>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  headline: { paddingHorizontal: screenGutter, gap: 6 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  title: { flex: 1 },
  saved: { minHeight: 40, minWidth: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  entries: { flexDirection: 'row', gap: GAP, paddingHorizontal: screenGutter },
  card: { borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  body: { padding: 12, gap: 4 },
  icon: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.forestSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  go: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4, minHeight: 24 },
});
