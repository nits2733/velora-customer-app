import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { DesignPicture } from '@/components/room/DesignCard';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { HeartButton } from '@/components/ui/HeartButton';
import { Pressable } from '@/components/ui/Pressable';
import { freshDesignIds } from '@/content/home';
import { roomDesignById } from '@/content/rooms';
import { useFavorites } from '@/hooks/useFavorites';
import { colors, radius, screenGutter, shadow } from '@/theme';

const IMAGE_H = 200;

/** Designs picked from the room galleries. Each opens its own design page; the heart saves the design like it does everywhere else. */
export function FreshInspiration() {
  const { width: screenW } = useWindowDimensions();
  const w = screenW - screenGutter * 2;
  const { isSaved, toggle } = useFavorites();
  const items = freshDesignIds.map((id) => roomDesignById(id)).filter((x): x is NonNullable<typeof x> => !!x);

  return (
    <View style={styles.list}>
      {items.map(({ design: d, config }) => (
        <View key={d.id} style={styles.card}>
          <Pressable
            onPress={() => router.push({ pathname: '/room/design/[id]', params: { id: d.id } })}
            accessibilityRole="link"
            accessibilityLabel={`${d.title}. ${config.name}. View design`}
          >
            <View>
              <DesignPicture design={d} width={w} height={IMAGE_H} />
              <Badge label={config.name} tone="light" style={styles.tag} />
            </View>
            <View style={styles.body}>
              <AppText variant="title" numberOfLines={2}>
                {d.title}
              </AppText>
              <AppText variant="caption" color={colors.inkSoft} numberOfLines={1}>
                {d.style} · {d.materials.slice(0, 2).join(' · ')}
              </AppText>
              <View style={styles.footer}>
                <AppText variant="caption" color={colors.inkSoft} numberOfLines={1} style={styles.flex}>
                  {d.features.slice(0, 2).join(' · ')}
                </AppText>
                <View style={styles.inline}>
                  <AppText variant="captionStrong">View design</AppText>
                  <Feather name="arrow-right" size={14} color={colors.ink} />
                </View>
              </View>
            </View>
          </Pressable>
          <HeartButton style={styles.heart} saved={isSaved(d.id)} onToggle={() => toggle(d.id)} />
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
