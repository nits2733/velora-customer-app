import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { GallerySkeleton, MasonryGallery } from '@/components/explore/MasonryGallery';
import { SectionBlock } from '@/components/serviceDetail/ServiceSections';
import { Button } from '@/components/ui/Button';
import { useExploreDesigns } from '@/hooks/useExploreApi';
import { apiCard, type GalleryCard } from '@/utils/exploreFeed';

const MAX_IDEAS = 8;

/** Opens a live design on its own page. */
export const openLiveDesign = (card: GalleryCard) => {
  if (card.apiId !== null) router.push({ pathname: '/design/[id]', params: { id: String(card.apiId) } });
};

/**
 * The admin's published designs for one room (category), newest curation first. Whatever the admin publishes, hides,
 * retitles or re-photographs shows here without an app update. Renders nothing while there are none, so a room the
 * admin has not filled yet keeps the page it already had.
 */
export function useLiveRoomIdeas(categoryId: number | undefined) {
  const query = useExploreDesigns({ category: categoryId, sortBy: 'curated' }, categoryId !== undefined);
  const cards = useMemo(() => (query.data?.pages.flatMap((p) => p.content) ?? []).slice(0, MAX_IDEAS).map(apiCard), [query.data]);
  return { cards, loading: categoryId !== undefined && query.isPending, total: query.data?.pages[0]?.totalElements ?? 0 };
}

/** With `titled` the list sits in its own section block (rich room page); without it, it is bare (simple room page). */
export function LiveRoomIdeas({ categoryId, roomName, titled }: { categoryId: number; roomName: string; titled?: string }) {
  const { cards, loading, total } = useLiveRoomIdeas(categoryId);
  if (!cards.length && !loading) return null;
  const list = loading ? (
    <GallerySkeleton count={4} />
  ) : (
    <View style={styles.wrap}>
      <MasonryGallery items={cards} onOpen={openLiveDesign} />
      {total > cards.length ? (
        <Button label={`See all ${total} ${roomName.toLowerCase()} designs`} variant="quiet" onPress={() => router.push({ pathname: '/explore', params: { room: roomName } })} />
      ) : null}
    </View>
  );
  return titled ? (
    <SectionBlock eyebrow="From the Grihvasu library" title={titled}>
      {list}
    </SectionBlock>
  ) : (
    list
  );
}

const styles = StyleSheet.create({ wrap: { gap: 8 } });
