import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { useFreshDesigns } from '@/hooks/useExploreApi';
import { apiKey } from '@/utils/exploreFeed';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { HeartButton } from '@/components/ui/HeartButton';
import { Pressable } from '@/components/ui/Pressable';
import { useFavorites } from '@/hooks/useFavorites';
import { colors, radius, screenGutter, shadow } from '@/theme';

const IMAGE_H = 200;

/**
 * The newest designs the admin has published, each opening its own design page; the heart saves the design like it does
 * everywhere else. Nothing bundled with the app stands in for them: with none published (or none ever fetched) the
 * section is hidden by the Home screen (see `useShowFreshInspiration`). If a refresh fails, the last designs stay.
 */
export function FreshInspiration() {
  const fresh = useFreshDesigns();
  const { width: screenW } = useWindowDimensions();
  const w = screenW - screenGutter * 2;
  const { isSaved, toggle } = useFavorites();

  if (fresh.isPending) {
    return (
      <View style={styles.list}>
        <Skeleton height={IMAGE_H + 110} r={radius.lg} />
        <Skeleton height={IMAGE_H + 110} r={radius.lg} />
      </View>
    );
  }
  if (!fresh.data?.length) return null;

  return (
    <View style={styles.list}>
      {fresh.data.map((d) => (
        <View key={d.id} style={styles.card}>
          <Pressable
            onPress={() => router.push({ pathname: '/design/[id]', params: { id: String(d.id) } })}
            accessibilityRole="link"
            accessibilityLabel={`${d.title}. ${d.categoryName}. View design`}
          >
            <View>
              <RemoteImage src={d.coverImageUrl} width={w} height={IMAGE_H} style={{ width: w, height: IMAGE_H }} />
              {d.categoryName ? <Badge label={d.categoryName} tone="light" style={styles.tag} /> : null}
            </View>
            <View style={styles.body}>
              <AppText variant="title" numberOfLines={2}>
                {d.title}
              </AppText>
              <AppText variant="caption" color={colors.inkSoft} numberOfLines={1}>
                {d.styleTags.slice(0, 3).join(' · ') || d.categoryName}
              </AppText>
              <View style={styles.footer}>
                <AppText variant="caption" color={colors.inkSoft} numberOfLines={1} style={styles.flex}>
                  {d.summary ?? ''}
                </AppText>
                <View style={styles.inline}>
                  <AppText variant="captionStrong">View design</AppText>
                  <Feather name="arrow-right" size={14} color={colors.ink} />
                </View>
              </View>
            </View>
          </Pressable>
          <HeartButton style={styles.heart} saved={isSaved(apiKey(d.id))} onToggle={() => toggle(apiKey(d.id))} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { paddingHorizontal: screenGutter, gap: 14 },
  card: { borderRadius: radius.lg, backgroundColor: colors.surface, overflow: 'hidden', ...shadow.card },
  tag: { position: 'absolute', top: 12, left: 12 },
  heart: { position: 'absolute', top: 12, right: 12 },
  body: { padding: 14, gap: 4 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
