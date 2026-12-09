import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MasonryGallery } from '@/components/explore/MasonryGallery';
import { RichRoomPage } from '@/components/room/RichRoomPage';
import { roomConfigFor } from '@/content/rooms';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { galleryItems } from '@/content/explore';
import { roomFallbackImage, roomFallbackImages } from '@/content/home';
import { useAsync } from '@/hooks/useAsync';
import { categoryService } from '@/services/categoryService';
import { colors, radius, screenGutter } from '@/theme';

const HERO_H = 260;
const MAX_IDEAS = 8;

/**
 * One room: its description, the design ideas for that room, and the two things a customer can do next,
 * plan the room with Grihvasu or keep browsing in Explore. Rooms come from the categories API.
 */
export default function RoomScreen() {
  const { id, type, style } = useLocalSearchParams<{ id: string; type?: string; style?: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const categories = useAsync(categoryService.list);

  const room = useMemo(
    () => (categories.data ?? []).find((c) => String(c.id) === id && c.serviceGroup === 'HOME_PROJECT') ?? null,
    [categories.data, id],
  );
  const ideas = useMemo(
    () => (room ? galleryItems.filter((g) => g.room === room.name).sort((a, b) => a.rank - b.rank) : []),
    [room],
  );
  const loading = categories.loading && !categories.data;

  // Rooms with a full config get the rich page; the rest keep this simple one until they have one.
  const rich = room ? roomConfigFor(room.name) : null;
  if (room && rich) {
    return (
      <View style={styles.root}>
        <RichRoomPage config={rich} room={room} categories={categories.data ?? []} initialFilters={{ type, style }} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32 }} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          {room ? (
            <RemoteImage
              src={room.imageUrl ?? roomFallbackImages[room.name.toLowerCase()] ?? roomFallbackImage}
              width={width}
              height={HERO_H}
              style={StyleSheet.absoluteFill}
            />
          ) : null}
          <LinearGradient colors={['rgba(8,24,16,0.4)', 'transparent']} style={styles.topFade} />
          <Pressable
            style={[styles.back, { top: insets.top + 8 }]}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Feather name="arrow-left" size={20} color={colors.ink} />
          </Pressable>
        </View>

        <View style={styles.body}>
          {loading ? (
            <>
              <Skeleton height={32} width="60%" />
              <Skeleton height={64} />
            </>
          ) : categories.error && !categories.data ? (
            <ErrorState error={categories.error} onRetry={categories.reload} />
          ) : !room ? (
            <>
              <AppText variant="h2">This space is not available</AppText>
              <Button label="Back to Home" onPress={() => router.replace('/')} />
            </>
          ) : (
            <>
              <AppText variant="eyebrow" color={colors.clay}>
                Explore by room
              </AppText>
              <AppText variant="h1" accessibilityRole="header">
                {room.name}
              </AppText>
              {room.description ? (
                <AppText variant="body" color={colors.inkSoft}>
                  {room.description}
                </AppText>
              ) : null}

              <View style={styles.actions}>
                <Button
                  label={`Plan my ${room.name.toLowerCase()} with Grihvasu`}
                  onPress={() => router.push({ pathname: '/request/new', params: { service: 'full-home', room: String(room.id) } })}
                />
                <Button
                  label="Browse all designs"
                  variant="quiet"
                  onPress={() => router.push({ pathname: '/explore', params: { room: room.name } })}
                />
              </View>

              <View style={styles.ideas}>
                <AppText variant="h2" accessibilityRole="header" style={styles.ideasTitle}>
                  Ideas for your {room.name.toLowerCase()}
                </AppText>
                {ideas.length ? (
                  <MasonryGallery
                    items={ideas.slice(0, MAX_IDEAS)}
                    onOpen={(itemId) => router.push({ pathname: '/item/[id]', params: { id: itemId } })}
                  />
                ) : (
                  <AppText variant="body" color={colors.inkSoft}>
                    Design ideas for this space are on the way. You can still ask Grihvasu to plan it with you.
                  </AppText>
                )}
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  hero: { height: HERO_H, backgroundColor: colors.surfaceMuted },
  topFade: { ...StyleSheet.absoluteFill, height: 120 },
  back: {
    position: 'absolute',
    left: screenGutter,
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: screenGutter, paddingTop: 20, gap: 12 },
  actions: { gap: 4, marginTop: 8 },
  ideasTitle: { paddingHorizontal: screenGutter },
  ideas: { gap: 12, marginTop: 16, marginHorizontal: -screenGutter },
});
