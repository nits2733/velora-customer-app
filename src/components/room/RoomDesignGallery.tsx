import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import type { Labelled, RoomConfig } from '@/content/rooms/types';
import { useFavorites } from '@/hooks/useFavorites';
import { colors, radius, screenGutter } from '@/theme';
import { countActive, filterDesigns, photosFirst, type DesignFilters } from '@/utils/roomBrief';
import { DesignCard } from './DesignCard';

const PAGE = 6;
const GAP = 12;

interface Props {
  config: RoomConfig;
  filters: DesignFilters;
  onChange: (next: DesignFilters) => void;
}

function Row({ title, options, value, onPick }: { title: string; options: Labelled[]; value: string | undefined; onPick: (id: string | undefined) => void }) {
  return (
    <View style={styles.rowWrap}>
      <AppText variant="captionStrong" color={colors.inkSoft} style={styles.rowTitle}>
        {title}
      </AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {options.map((o) => (
          <Chip key={o.id} label={o.label} selected={value === o.id} onPress={() => onPick(value === o.id ? undefined : o.id)} />
        ))}
      </ScrollView>
    </View>
  );
}

/** The main inspiration gallery: style chips always visible, the other filters one tap away, and a count that tells the truth. */
export function RoomDesignGallery({ config, filters, onChange }: Props) {
  const { width } = useWindowDimensions();
  const { isSaved } = useFavorites();
  const [more, setMore] = useState(false);
  const [shown, setShown] = useState(PAGE);

  const columns = width >= 760 ? 2 : 1;
  const cardW = Math.floor((width - screenGutter * 2 - GAP * (columns - 1)) / columns);
  const saved = useMemo(() => new Set(config.designs.filter((d) => isSaved(d.id)).map((d) => d.id)), [config.designs, isSaved]);
  const matches = useMemo(() => photosFirst(filterDesigns(config.designs, filters, saved)), [config.designs, filters, saved]);
  const active = countActive(filters);

  const set = (patch: Partial<DesignFilters>) => {
    setShown(PAGE);
    onChange({ ...filters, ...patch });
  };

  const styleOptions = config.styles.map((s) => ({ id: s, label: s }));
  const typeOptions = config.types.map((t) => ({ id: t.id, label: t.label }));
  const elementOptions = config.elements.map((e) => ({ id: e.id, label: e.label }));

  return (
    <View style={styles.wrap}>
      <Row title="Explore by style" options={styleOptions} value={filters.style} onPick={(id) => set({ style: id })} />
      {more ? (
        <>
          <Row title="Room type" options={typeOptions} value={filters.type} onPick={(id) => set({ type: id })} />
          <Row title="Room size" options={config.sizes} value={filters.size} onPick={(id) => set({ size: id })} />
          <Row title="Budget preference" options={config.budgets} value={filters.budget} onPick={(id) => set({ budget: id })} />
          <Row title="Key requirement" options={config.needs} value={filters.need} onPick={(id) => set({ need: id })} />
          <Row title="Part of the room" options={elementOptions} value={filters.element} onPick={(id) => set({ element: id })} />
        </>
      ) : null}

      <View style={styles.bar}>
        <Chip label={more ? 'Fewer filters' : 'More filters'} selected={more} onPress={() => setMore(!more)} />
        <Chip label="Saved" selected={!!filters.savedOnly} onPress={() => set({ savedOnly: !filters.savedOnly })} />
        {active > 0 ? <Chip label={`Clear (${active})`} selected={false} onPress={() => set({ type: undefined, style: undefined, size: undefined, budget: undefined, need: undefined, element: undefined, savedOnly: false })} /> : null}
      </View>

      <AppText variant="caption" color={colors.inkSoft} style={styles.count} accessibilityLiveRegion="polite">
        {matches.length === 0 ? 'No designs match' : `${matches.length} design${matches.length === 1 ? '' : 's'}`}
      </AppText>

      {matches.length === 0 ? (
        <View style={styles.empty}>
          <AppText variant="bodyStrong">{filters.savedOnly && active === 1 ? 'You have not saved any designs yet' : 'No designs match these filters'}</AppText>
          <AppText variant="caption" color={colors.inkSoft}>
            {filters.savedOnly && active === 1 ? 'Tap the heart on a design to keep it here.' : 'Try removing a filter to see more.'}
          </AppText>
        </View>
      ) : (
        <View style={styles.grid}>
          {matches.slice(0, shown).map((d) => (
            <DesignCard key={d.id} design={d} config={config} width={cardW} />
          ))}
        </View>
      )}

      {matches.length > shown ? (
        <View style={styles.pad}>
          <Button label={`Show more designs (${matches.length - shown} more)`} variant="quiet" onPress={() => setShown(shown + PAGE)} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  rowWrap: { gap: 2 },
  rowTitle: { paddingHorizontal: screenGutter },
  chips: { paddingHorizontal: screenGutter, columnGap: 8 },
  bar: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: screenGutter, columnGap: 8 },
  count: { paddingHorizontal: screenGutter },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, paddingHorizontal: screenGutter },
  empty: { marginHorizontal: screenGutter, padding: 18, gap: 4, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted },
  pad: { paddingHorizontal: screenGutter },
});
