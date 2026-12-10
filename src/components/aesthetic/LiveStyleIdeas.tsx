import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { GallerySkeleton, MasonryGallery } from '@/components/explore/MasonryGallery';
import { openLiveDesign } from '@/components/room/LiveRoomIdeas';
import { SectionBlock } from '@/components/serviceDetail/ServiceSections';
import { Button } from '@/components/ui/Button';
import { useExploreDesigns, useExploreStyles } from '@/hooks/useExploreApi';
import { apiCard } from '@/utils/exploreFeed';

const MAX = 6;

/**
 * The admin's published designs tagged with this style. The section appears only when there are some, so a style
 * nobody has published for yet keeps the page it had.
 */
export function LiveStyleIdeas({ short }: { short: string }) {
  const styles_ = useExploreStyles();
  // The aesthetic's short name ("Earthy") is matched to a label the library really uses ("Earthy & Organic").
  const style = useMemo(() => {
    const want = short.trim().toLowerCase();
    const list = styles_.data ?? [];
    return (list.find((x) => x.name.toLowerCase() === want) ?? list.find((x) => x.name.toLowerCase().startsWith(want)))?.name;
  }, [styles_.data, short]);
  const query = useExploreDesigns({ styles: style ? [style] : undefined, sortBy: 'curated' }, !!style);
  const cards = useMemo(() => (query.data?.pages.flatMap((p) => p.content) ?? []).slice(0, MAX).map(apiCard), [query.data]);
  const total = query.data?.pages[0]?.totalElements ?? 0;
  if (!style || (!query.isPending && !cards.length)) return null;
  return (
    <SectionBlock eyebrow="From the Grihvasu library" title={`${short} designs`}>
      {query.isPending ? (
        <GallerySkeleton count={4} />
      ) : (
        <View style={styles.wrap}>
          <MasonryGallery items={cards} onOpen={openLiveDesign} />
          {total > cards.length ? (
            <Button label={`See all ${total} ${short} designs`} variant="quiet" onPress={() => router.push({ pathname: '/explore', params: { style, tag: '', apply: String(Date.now()) } })} />
          ) : null}
        </View>
      )}
    </SectionBlock>
  );
}

const styles = StyleSheet.create({ wrap: { gap: 8 } });
